"use client";

/**
 * The only module the UI calls for account, wallet and ticket actions.
 * Today it talks to the simulated backend in the browser; swap the bodies for
 * fetch() calls to the real platform API and the pages keep working.
 */
import { getGame, openDrawNo, salesCloseAt, type Line } from "../games";
import { fmtDateTime, isoDay, naira, normalisePhone } from "../format";
import {
  addMessage,
  addTx,
  applyDeposit,
  createUser,
  DEMO_LOGIN,
  demoHash,
  DEPOSIT_RANGE,
  depositsOnDay,
  placeTicket,
  WITHDRAW_PROCESSING_MS,
  WITHDRAW_RANGE,
} from "./engine";
import { mutate, readState, sessionUser } from "./store";
import type { BankAccount, DemoState, Ticket, UserRecord } from "./types";

export class ApiError extends Error {}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const latency = () => wait(350 + Math.floor(Math.random() * 350));

function requireUser(s: DemoState): UserRecord {
  const u = sessionUser(s);
  if (!u) throw new ApiError("Please log in to continue.");
  return u;
}

function assertNotOnBreak(u: UserRecord, now: number) {
  if (u.limits.breakUntil && u.limits.breakUntil > now) {
    throw new ApiError(`Your account is on a break until ${fmtDateTime(u.limits.breakUntil)}.`);
  }
}

export function validatePassword(pw: string): string | null {
  if (pw.length < 8 || pw.length > 16) return "Use 8 to 16 characters.";
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return "Use letters and numbers.";
  return null;
}

export function ageOn(dob: string, now: number): number {
  const [y, m, d] = dob.split("-").map(Number);
  const today = isoDay(now).split("-").map(Number);
  let age = today[0] - y;
  if (today[1] < m || (today[1] === m && today[2] < d)) age--;
  return age;
}

/* ------------------------------------------------------------------ */
/* Auth                                                                 */
/* ------------------------------------------------------------------ */

export async function login(phoneInput: string, password: string) {
  await latency();
  const phone = normalisePhone(phoneInput);
  if (!phone) throw new ApiError("Enter a valid Nigerian mobile number.");
  mutate((s) => {
    const u = s.users[phone];
    if (!u || u.passwordHash !== demoHash(password)) throw new ApiError("That mobile number and password don't match.");
    s.sessionPhone = phone;
  });
}

export function logout() {
  mutate((s) => {
    s.sessionPhone = null;
  });
}

export function phoneExists(phoneInput: string): boolean {
  const phone = normalisePhone(phoneInput);
  return !!phone && !!readState().users[phone];
}

/** One-time codes live only in memory for this tab. The demo shows the code on screen. */
const otps = new Map<string, { code: string; expires: number }>();

export async function requestOtp(phoneInput: string, purpose: "register" | "reset"): Promise<string> {
  await latency();
  const phone = normalisePhone(phoneInput);
  if (!phone) throw new ApiError("Enter a valid Nigerian mobile number.");
  const exists = !!readState().users[phone];
  if (purpose === "register" && exists) throw new ApiError("This number already has an account. Log in instead.");
  if (purpose === "reset" && !exists) throw new ApiError("We couldn't find an account for this number.");
  const code = String(100000 + Math.floor(Math.random() * 900000));
  otps.set(phone, { code, expires: Date.now() + 10 * 60_000 });
  return code;
}

function checkOtp(phone: string, code: string) {
  const entry = otps.get(phone);
  if (!entry || entry.expires < Date.now()) throw new ApiError("That code has expired. Request a new one.");
  if (entry.code !== code.trim()) throw new ApiError("That code isn't right. Check it and try again.");
  otps.delete(phone);
}

export interface RegisterInput {
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  dob: string;
  state: string;
  referralCode: string;
  otp: string;
}

export async function register(input: RegisterInput) {
  await latency();
  const phone = normalisePhone(input.phone);
  if (!phone) throw new ApiError("Enter a valid Nigerian mobile number.");
  checkOtp(phone, input.otp);
  const now = Date.now();
  if (ageOn(input.dob, now) < 18) throw new ApiError("You must be 18 or older to play.");
  mutate((s) => {
    if (s.users[phone]) throw new ApiError("This number already has an account.");
    const code = input.referralCode.trim().toUpperCase();
    const referrer = code ? Object.values(s.users).find((x) => x.referralCode === code) : undefined;
    if (code && !referrer) throw new ApiError("That referral code isn't valid.");
    const u = createUser(
      s,
      {
        phone,
        password: input.password,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        email: input.email.trim(),
        dob: input.dob,
        state: input.state,
        referredBy: referrer ? code : null,
      },
      now,
    );
    if (referrer) referrer.referrals.unshift({ name: `${u.firstName} ${u.lastName.charAt(0)}.`, at: now, rewarded: false });
    s.sessionPhone = phone;
  });
}

export async function resetPassword(phoneInput: string, otp: string, password: string) {
  await latency();
  const phone = normalisePhone(phoneInput);
  if (!phone) throw new ApiError("Enter a valid Nigerian mobile number.");
  checkOtp(phone, otp);
  mutate((s) => {
    const u = s.users[phone];
    if (!u) throw new ApiError("We couldn't find an account for this number.");
    u.passwordHash = demoHash(password);
    addMessage(s, u, { at: Date.now(), kind: "info", title: "Password changed", body: "Your password was reset. If this wasn't you, contact support straight away." });
  });
}

/* ------------------------------------------------------------------ */
/* Profile & limits                                                     */
/* ------------------------------------------------------------------ */

export async function updateProfile(data: { firstName: string; lastName: string; email: string; state: string }) {
  await latency();
  mutate((s) => {
    const u = requireUser(s);
    u.firstName = data.firstName.trim();
    u.lastName = data.lastName.trim();
    u.email = data.email.trim();
    u.state = data.state;
  });
}

export async function changePassword(current: string, next: string) {
  await latency();
  mutate((s) => {
    const u = requireUser(s);
    if (u.passwordHash !== demoHash(current)) throw new ApiError("Your current password isn't right.");
    u.passwordHash = demoHash(next);
  });
}

export async function setDepositLimit(limit: number | null) {
  await latency();
  mutate((s) => {
    requireUser(s).limits.dailyDeposit = limit;
  });
}

export async function takeBreak(days: number) {
  await latency();
  mutate((s) => {
    const u = requireUser(s);
    const until = Date.now() + days * 86_400_000;
    u.limits.breakUntil = until;
    addMessage(s, u, { at: Date.now(), kind: "info", title: "Your break has started", body: `Deposits and ticket purchases are paused until ${fmtDateTime(until)}.` });
  });
}

/* ------------------------------------------------------------------ */
/* Wallet                                                               */
/* ------------------------------------------------------------------ */

export async function deposit(amount: number, method: string) {
  await wait(900);
  const now = Date.now();
  return mutate((s) => {
    const u = requireUser(s);
    assertNotOnBreak(u, now);
    if (!Number.isFinite(amount) || amount < DEPOSIT_RANGE.min || amount > DEPOSIT_RANGE.max) {
      throw new ApiError(`Enter an amount between ${naira(DEPOSIT_RANGE.min)} and ${naira(DEPOSIT_RANGE.max)}.`);
    }
    const limit = u.limits.dailyDeposit;
    if (limit != null && depositsOnDay(u, now) + amount > limit) {
      throw new ApiError(`This would go over your daily deposit limit of ${naira(limit)}.`);
    }
    const hadBonus = u.bonus != null;
    const tx = applyDeposit(s, u, Math.round(amount), method, now);
    return { tx, bonusAwarded: !hadBonus && u.bonus ? u.bonus.amount : 0 };
  });
}

export async function withdraw(amount: number, account: BankAccount) {
  await wait(900);
  const now = Date.now();
  return mutate((s) => {
    const u = requireUser(s);
    if (!Number.isFinite(amount) || amount < WITHDRAW_RANGE.min) throw new ApiError(`The minimum withdrawal is ${naira(WITHDRAW_RANGE.min)}.`);
    if (amount > u.cash) throw new ApiError(`You can withdraw up to ${naira(u.cash)}.`);
    if (!/^\d{10}$/.test(account.accountNumber)) throw new ApiError("Account numbers have 10 digits.");
    u.bankAccount = account;
    return addTx(s, u, {
      at: now,
      type: "withdrawal",
      amount: Math.round(amount),
      dir: "dr",
      ref: `WDR-${now.toString(36).toUpperCase()}`,
      note: `Withdrawal to ${account.bank} ••••${account.accountNumber.slice(-4)}`,
      status: "pending",
      completesAt: now + WITHDRAW_PROCESSING_MS,
    });
  });
}

/* ------------------------------------------------------------------ */
/* Tickets                                                              */
/* ------------------------------------------------------------------ */

export async function buyTicket(gameSlug: string, lines: Line[]): Promise<Ticket> {
  await wait(700);
  const now = Date.now();
  return mutate((s) => {
    const u = requireUser(s);
    assertNotOnBreak(u, now);
    const game = getGame(gameSlug);
    if (!game) throw new ApiError("This game isn't available.");
    if (lines.length === 0) throw new ApiError("Add at least one line to your slip.");
    for (const l of lines) {
      const unique = new Set(l.numbers).size === l.numbers.length;
      const inRange = l.numbers.every((x) => Number.isInteger(x) && x >= 1 && x <= game.pool);
      if (!unique || !inRange || l.numbers.length < game.pickMin || l.numbers.length > game.pickMax) throw new ApiError("One of your lines isn't complete.");
      if (game.bonus && (l.bonus == null || l.bonus < 1 || l.bonus > game.bonus.pool)) throw new ApiError(`Pick a ${game.bonus.name} for every line.`);
      if (l.stake < game.minStake || l.stake > game.maxStake) throw new ApiError(`Stakes must be between ${naira(game.minStake)} and ${naira(game.maxStake)}.`);
    }
    const total = lines.reduce((sum, l) => sum + l.stake, 0);
    if (total > u.cash) throw new ApiError(`You need ${naira(total - u.cash)} more in your wallet.`);
    const n = openDrawNo(game, now);
    if (salesCloseAt(game, n) <= now) throw new ApiError("Sales for this draw have closed. Try the next one.");
    return placeTicket(s, u, gameSlug, n, lines, now);
  });
}

/* ------------------------------------------------------------------ */
/* Inbox & misc                                                         */
/* ------------------------------------------------------------------ */

export function markRead(id: string, read = true) {
  mutate((s) => {
    const m = requireUser(s).inbox.find((x) => x.id === id);
    if (m) m.read = read;
  });
}

export function markAllRead() {
  mutate((s) => requireUser(s).inbox.forEach((m) => (m.read = true)));
}

export function deleteMessage(id: string) {
  mutate((s) => {
    const u = requireUser(s);
    u.inbox = u.inbox.filter((m) => m.id !== id);
  });
}

/* ------------------------------------------------------------------ */
/* Casino                                                               */
/* ------------------------------------------------------------------ */

/**
 * Settle one casino round against the cash balance: debit the stake, credit any win.
 * In production the game provider reports rounds to the wallet server-to-server.
 */
export function casinoRound(gameName: string, bet: number, win: number): number {
  const now = Date.now();
  return mutate((s) => {
    const u = requireUser(s);
    assertNotOnBreak(u, now);
    if (bet > u.cash) throw new ApiError(`You need ${naira(bet - u.cash)} more to spin. Deposit or lower your bet.`);
    const ref = `CAS-${now.toString(36).toUpperCase()}`;
    addTx(s, u, { at: now, type: "wager", amount: bet, dir: "dr", ref, note: `Casino · ${gameName} · spin` });
    if (win > 0) addTx(s, u, { at: now, type: "winning", amount: win, dir: "cr", ref, note: `Casino win · ${gameName}` });
    return u.cash;
  });
}

export async function joinNpflWaitlist(contact: string) {
  await latency();
  const value = contact.trim();
  const phone = normalisePhone(value);
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value.toLowerCase() : null;
  if (!phone && !email) throw new ApiError("Enter a mobile number or email address.");
  mutate((s) => {
    const key = phone ?? email!;
    if (!s.npflWaitlist.includes(key)) s.npflWaitlist.push(key);
  });
}

export { DEMO_LOGIN };
