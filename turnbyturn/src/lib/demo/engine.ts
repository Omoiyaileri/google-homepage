/**
 * Simulated TurnByTurn backend logic. Everything here runs in the browser against a
 * draft copy of the demo state; `store.ts` persists the result to localStorage.
 *
 * Replace this layer with calls to the real player-account platform when it exists:
 * the UI only talks to `api.ts`.
 */
import { drawId, drawResult, drawTime, evaluateLine, GAMES, getGame, lastDrawNo, openDrawNo, type Line } from "../games";
import { fmtDateTime, isoDay, naira, pad } from "../format";
import { hashString, seededRng, drawUnique } from "../rng";
import type { DemoState, Message, Ticket, Tx, UserRecord } from "./types";

export const STATE_VERSION = 1;

export const WELCOME_BONUS = { pct: 1, cap: 10_000, minDeposit: 500, wagerX: 3, days: 30 };
export const REFERRAL_REWARD = 1_000;
export const DEPOSIT_RANGE = { min: 100, max: 1_000_000 };
export const WITHDRAW_RANGE = { min: 1_000, max: 1_000_000 };
export const WITHDRAW_PROCESSING_MS = 2 * 60_000;

export const DEMO_LOGIN = { phone: "8012345678", password: "Demo1234!" };

/** Demo-only password hash. Never use this for real credentials. */
export function demoHash(password: string): string {
  return `demo$${hashString(`tbt::${password}`).toString(16)}`;
}

export function emptyState(): DemoState {
  return { version: STATE_VERSION, users: {}, sessionPhone: null, nextPlayerId: 20551, ticketSeq: 40, txSeq: 2_185_000, npflWaitlist: [] };
}

function nextTxId(s: DemoState): string {
  s.txSeq += 1;
  return String(s.txSeq);
}

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
export function nextTicketId(s: DemoState): string {
  s.ticketSeq += 1;
  const h = hashString(`ticket-${s.ticketSeq}`);
  return `${pad(s.ticketSeq, 4)}-${LETTERS[h % LETTERS.length]}${LETTERS[(h >>> 8) % LETTERS.length]}`;
}

export function referralCodeFor(playerId: number, firstName: string): string {
  const base = firstName.replace(/[^a-z]/gi, "").toUpperCase().slice(0, 4).padEnd(3, "X");
  return `${base}${(hashString(`ref-${playerId}`) % 9000) + 1000}`;
}

export function addTx(
  s: DemoState,
  u: UserRecord,
  tx: Omit<Tx, "id" | "balance" | "status"> & { status?: Tx["status"] },
): Tx {
  u.cash += tx.dir === "cr" ? tx.amount : -tx.amount;
  const full: Tx = { status: "completed", ...tx, id: nextTxId(s), balance: u.cash };
  u.transactions.unshift(full);
  return full;
}

export function addMessage(s: DemoState, u: UserRecord, m: Omit<Message, "id" | "read">) {
  u.inbox.unshift({ ...m, id: `m${nextTxId(s)}`, read: false });
}

/* ------------------------------------------------------------------ */
/* Deposits, bonuses, referrals                                         */
/* ------------------------------------------------------------------ */

export function depositsOnDay(u: UserRecord, at: number): number {
  const day = isoDay(at);
  return u.transactions
    .filter((t) => t.type === "deposit" && t.status === "completed" && isoDay(t.at) === day)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function applyDeposit(s: DemoState, u: UserRecord, amount: number, method: string, at: number): Tx {
  const tx = addTx(s, u, { at, type: "deposit", amount, dir: "cr", ref: `DEP-${hashString(`${u.phone}${at}`).toString(36).toUpperCase()}`, note: `Deposit via ${method}` });
  const first = u.firstDepositAt == null;
  if (first) {
    u.firstDepositAt = at;
    if (amount >= WELCOME_BONUS.minDeposit) {
      const bonus = Math.min(WELCOME_BONUS.cap, Math.round(amount * WELCOME_BONUS.pct));
      u.bonus = {
        id: `B${tx.id}`,
        name: "Welcome bonus",
        amount: bonus,
        wagerTarget: bonus * WELCOME_BONUS.wagerX,
        wagered: 0,
        status: "active",
        grantedAt: at,
        expiresAt: at + WELCOME_BONUS.days * 86_400_000,
      };
      addMessage(s, u, {
        at,
        kind: "bonus",
        title: `Your ${naira(bonus)} welcome bonus is here`,
        body: `We matched your first deposit. Play ${naira(bonus * WELCOME_BONUS.wagerX)} in tickets within ${WELCOME_BONUS.days} days and the ${naira(bonus)} moves to your cash balance.`,
      });
    }
    // Reward whoever referred this player.
    if (u.referredBy && amount >= WELCOME_BONUS.minDeposit) {
      const referrer = Object.values(s.users).find((x) => x.referralCode === u.referredBy);
      const entry = referrer?.referrals.find((r) => r.name === `${u.firstName} ${u.lastName.charAt(0)}.` && !r.rewarded);
      if (referrer && entry) {
        entry.rewarded = true;
        addTx(s, referrer, { at, type: "bonus", amount: REFERRAL_REWARD, dir: "cr", ref: `REF-${u.playerId}`, note: `Refer a friend reward (${entry.name})` });
        addMessage(s, referrer, { at, kind: "bonus", title: `${naira(REFERRAL_REWARD)} referral reward`, body: `${entry.name} made their first deposit. ${naira(REFERRAL_REWARD)} has been added to your cash balance.` });
      }
    }
  }
  return tx;
}

function applyWagerToBonus(s: DemoState, u: UserRecord, amount: number, at: number) {
  const b = u.bonus;
  if (!b || b.status !== "active") return;
  b.wagered = Math.min(b.wagerTarget, b.wagered + amount);
  if (b.wagered >= b.wagerTarget) {
    b.status = "released";
    b.releasedAt = at;
    addTx(s, u, { at, type: "bonus", amount: b.amount, dir: "cr", ref: b.id, note: `${b.name} released to cash` });
    addMessage(s, u, { at, kind: "bonus", title: `${naira(b.amount)} bonus released`, body: `You met the play-through on your ${b.name.toLowerCase()}. ${naira(b.amount)} is now in your cash balance.` });
  }
}

/* ------------------------------------------------------------------ */
/* Tickets                                                              */
/* ------------------------------------------------------------------ */

export function placeTicket(s: DemoState, u: UserRecord, gameSlug: string, drawNo: number, lines: Line[], at: number): Ticket {
  const game = getGame(gameSlug)!;
  const total = lines.reduce((sum, l) => sum + l.stake, 0);
  const ticket: Ticket = { id: nextTicketId(s), gameSlug, drawNo, lines, total, placedAt: at, status: "pending" };
  u.tickets.unshift(ticket);
  addTx(s, u, { at, type: "wager", amount: total, dir: "dr", ref: ticket.id, note: `${game.name} · draw ${drawId(game, drawNo)} · ${lines.length} line${lines.length > 1 ? "s" : ""}` });
  applyWagerToBonus(s, u, total, at);
  return ticket;
}

export function settleTicket(s: DemoState, u: UserRecord, t: Ticket, at: number) {
  const game = getGame(t.gameSlug);
  if (!game || t.status !== "pending") return;
  const result = drawResult(game, t.drawNo);
  const outcomes = t.lines.map((l) => evaluateLine(game, l, result, t.drawNo));
  const winnings = outcomes.reduce((sum, o) => sum + o.payout, 0);
  t.outcomes = outcomes;
  t.winnings = winnings;
  t.settledAt = at;
  t.status = winnings > 0 ? "won" : "lost";
  if (winnings > 0) {
    addTx(s, u, { at, type: "winning", amount: winnings, dir: "cr", ref: t.id, note: `${game.name} win · draw ${drawId(game, t.drawNo)}` });
    addMessage(s, u, {
      at,
      kind: "win",
      title: `You won ${naira(winnings)} on ${game.name}`,
      body: `Ticket #${t.id}, draw ${drawId(game, t.drawNo)} (${fmtDateTime(drawTime(game, t.drawNo))}). ${outcomes
        .map((o, i) => `Line ${i + 1}: ${o.hits} matched${o.bonusHit ? ` + ${game.bonus?.name ?? "bonus"}` : ""} → ${o.payout > 0 ? naira(o.payout) : "no prize"}`)
        .join(". ")}. Payout status: Paid to your cash balance. Verify with ticket ID ${t.id}.`,
    });
  }
}

/** Settle everything that is due: finished draws, processed withdrawals, expired bonuses. */
export function settleUser(s: DemoState, u: UserRecord, now: number): boolean {
  let changed = false;
  for (const t of [...u.tickets].reverse()) {
    if (t.status !== "pending") continue;
    const game = getGame(t.gameSlug);
    if (game && drawTime(game, t.drawNo) <= now) {
      settleTicket(s, u, t, now);
      changed = true;
    }
  }
  for (const tx of u.transactions) {
    if (tx.status === "pending" && tx.completesAt && tx.completesAt <= now) {
      tx.status = "completed";
      addMessage(s, u, { at: now, kind: "wallet", title: "Withdrawal paid", body: `${naira(tx.amount)} has been sent to your bank account (ref ${tx.ref}).` });
      changed = true;
    }
  }
  if (u.bonus?.status === "active" && u.bonus.expiresAt <= now) {
    u.bonus.status = "expired";
    changed = true;
  }
  return changed;
}

/* ------------------------------------------------------------------ */
/* Demo account seed                                                    */
/* ------------------------------------------------------------------ */

export function createUser(
  s: DemoState,
  data: { phone: string; password: string; firstName: string; lastName: string; email: string; dob: string; state: string; referredBy: string | null },
  at: number,
): UserRecord {
  const playerId = s.nextPlayerId++;
  const u: UserRecord = {
    playerId,
    phone: data.phone,
    passwordHash: demoHash(data.password),
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    dob: data.dob,
    state: data.state,
    createdAt: at,
    cash: 0,
    bonus: null,
    firstDepositAt: null,
    transactions: [],
    tickets: [],
    inbox: [],
    referralCode: referralCodeFor(playerId, data.firstName),
    referredBy: data.referredBy,
    referrals: [],
    limits: { dailyDeposit: null, breakUntil: null },
    bankAccount: null,
  };
  s.users[u.phone] = u;
  addMessage(s, u, {
    at,
    kind: "info",
    title: "Welcome to Turn By Turn",
    body: "Same odds for everybody. Every ticket you buy gets a draw ID and a receipt, and every payout is traceable in My Transactions. Make your first deposit to claim your welcome bonus.",
  });
  return u;
}

/** Builds the demo player with a realistic history relative to `now`. */
export function seedDemo(now: number): DemoState {
  const s = emptyState();
  const day = 86_400_000;
  const u = createUser(
    s,
    { phone: DEMO_LOGIN.phone, password: DEMO_LOGIN.password, firstName: "Ada", lastName: "Okafor", email: "ada.okafor@example.com", dob: "1994-06-12", state: "Lagos", referredBy: null },
    now - 21 * day - 7 * 3_600_000,
  );
  u.inbox[0].read = true;
  u.referrals.push({ name: "Tunde B.", at: now - 9 * day, rewarded: true });

  const events: Array<{ at: number; run: () => void }> = [];
  const rng = seededRng("seed-demo-player");

  const h = 3_600_000;
  events.push({ at: now - 20 * day - 5 * h, run: () => applyDeposit(s, u, 20_000, "Card", now - 20 * day - 5 * h) });
  events.push({ at: now - 9 * day - 2 * h, run: () => {
    addTx(s, u, { at: now - 9 * day - 2 * h, type: "bonus", amount: REFERRAL_REWARD, dir: "cr", ref: "REF-20550", note: "Refer a friend reward (Tunde B.)" });
  } });
  events.push({ at: now - 6 * day + 3 * h, run: () => applyDeposit(s, u, 10_000, "Bank transfer", now - 6 * day + 3 * h) });

  const ticket = (slug: string, drawsAgo: number, makeLines: (result: ReturnType<typeof drawResult>) => Line[]) => {
    const game = getGame(slug)!;
    const n = lastDrawNo(game, now) - drawsAgo;
    const dt = drawTime(game, n);
    const placed = dt - Math.min(6 * 3_600_000, (game.cutoffSec + 240) * 1000);
    let t: Ticket | undefined;
    events.push({ at: placed, run: () => { t = placeTicket(s, u, slug, n, makeLines(drawResult(game, n)), placed); } });
    events.push({ at: dt + 60_000, run: () => t && settleTicket(s, u, t, dt + 60_000) });
  };
  const others = (pool: number, exclude: number[], count: number) =>
    drawUnique(rng, pool, pool).filter((x) => !exclude.includes(x)).slice(0, count);
  const sorted = (a: number[]) => [...a].sort((x, y) => x - y);

  // A Daily Turn win: 3 of the 5 drawn numbers.
  ticket("daily-turn", 6, (r) => [{ numbers: sorted([...r.numbers.slice(0, 3), ...others(36, r.numbers, 2)]), stake: 200 }]);
  ticket("daily-turn", 3, (r) => [{ numbers: sorted(others(36, r.numbers, 4).concat(r.numbers[4])), stake: 100 }]);
  // Turn 5: two quick-pick style lines that miss.
  ticket("turn-5", 2, (r) => [
    { numbers: sorted([r.numbers[1], ...others(49, r.numbers, 4)]), bonus: ((r.bonus ?? 1) % 10) + 1, stake: 500 },
    { numbers: sorted(others(49, r.numbers, 5)), bonus: r.bonus, stake: 500 },
  ]);
  // Lucky 90: one line where both picks were drawn, one that misses.
  ticket("lucky-90", 4, (r) => [
    { numbers: sorted([r.numbers[0], r.numbers[3]]), stake: 50 },
    { numbers: sorted([r.numbers[2], ...others(90, r.numbers, 2)]), stake: 100 },
  ]);
  // Quick Turn: a few short games.
  ticket("quick-turn", 40, (r) => [{ numbers: sorted([...r.numbers.slice(0, 3), ...others(80, r.numbers, 2)]), stake: 200 }]);
  ticket("quick-turn", 25, (r) => [{ numbers: sorted([...r.numbers.slice(0, 2), ...others(80, r.numbers, 2)]), stake: 100 }]);
  ticket("quick-turn", 9, (r) => [{ numbers: sorted(others(80, r.numbers, 6)), stake: 100 }]);

  events.sort((a, b) => a.at - b.at).forEach((e) => e.run());

  // Open tickets for the next draws.
  for (const [slug, lines] of [
    ["turn-5", [{ numbers: [4, 11, 19, 32, 46], bonus: 7, stake: 200 }, { numbers: [2, 15, 23, 28, 41], bonus: 3, stake: 200 }]],
    ["daily-turn", [{ numbers: [3, 9, 17, 24, 35], stake: 100 }]],
  ] as Array<[string, Line[]]>) {
    const game = getGame(slug)!;
    placeTicket(s, u, slug, openDrawNo(game, now), lines, now - 40 * 60_000);
  }

  u.bankAccount = { bank: "Guaranty Trust Bank", accountNumber: "0123456789", accountName: "Ada Okafor" };
  // Leave the newest messages unread so the inbox badge has something to show.
  u.inbox.forEach((m, i) => (m.read = i > 1));
  return s;
}

export function gamesBySlug() {
  return Object.fromEntries(GAMES.map((g) => [g.slug, g]));
}
