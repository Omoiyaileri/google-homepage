"use client";

import Link from "next/link";
import { useState } from "react";
import { Shuffle, Trash, Plus, Eraser, Info, Ticket as TicketIcon, WarningCircle } from "@phosphor-icons/react";
import { useDemo } from "@/lib/demo/store";
import { ApiError, buyTicket } from "@/lib/demo/api";
import type { Ticket } from "@/lib/demo/types";
import { useNow } from "@/lib/hooks";
import { drawId, drawTime, getGame, headlinePrize, openDrawNo, pickInstruction, quickPick, type Game, type Line } from "@/lib/games";
import { fmtDateTime, naira, pad } from "@/lib/format";
import { useUi } from "@/components/providers/Providers";
import { Button, ButtonLink } from "@/components/ui/Button";
import { BallRow } from "@/components/ui/Ball";
import { CountdownBoxes, InlineCountdown } from "@/components/ui/Countdown";
import { Modal } from "@/components/ui/Modal";
import { Receipt, ReceiptRow } from "@/components/ui/Receipt";
import { salesCloseAt } from "@/lib/games";

const MAX_LINES = 10;

function lineValid(game: Game, numbers: number[], bonus: number | null) {
  const countOk = numbers.length >= game.pickMin && numbers.length <= game.pickMax;
  const bonusOk = !game.bonus || bonus != null;
  return countOk && bonusOk;
}

function lineTopPrize(game: Game, numbers: number[], stake: number): string {
  if (game.kind === "lotto") {
    const tiers = game.lottoTiers ?? {};
    const top = Object.values(tiers).includes("J") ? "the jackpot" : naira(stake * Math.max(...Object.values(tiers).filter((v): v is number => typeof v === "number")));
    return `Top prize: ${top}`;
  }
  if (game.kind === "nap") {
    const m = game.napTable?.[numbers.length];
    return m ? `If all ${numbers.length} are drawn: ${naira(stake * m)}` : "";
  }
  const row = game.kenoTable?.[numbers.length];
  const m = row?.[numbers.length];
  return m ? `Hit all ${numbers.length}: ${naira(stake * m)}` : "";
}

export function TicketBuilder({ slug }: { slug: string }) {
  const game = getGame(slug)!;
  const { ready, user } = useDemo();
  const { openAuth, toast } = useUi();
  const now = useNow();
  const n = now == null ? null : openDrawNo(game, now);

  const [numbers, setNumbers] = useState<number[]>([]);
  const [bonus, setBonus] = useState<number | null>(null);
  const [stake, setStake] = useState<number>(game.stakes[1] ?? game.stakes[0]);
  const [custom, setCustom] = useState("");
  const [usingCustom, setUsingCustom] = useState(false);
  const [slip, setSlip] = useState<Line[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Ticket | null>(null);
  const [qpCount, setQpCount] = useState(game.kind === "keno" ? 5 : game.pickMin);

  const effectiveStake = usingCustom ? Number(custom) : stake;
  const stakeValid = Number.isInteger(effectiveStake) && effectiveStake >= game.minStake && effectiveStake <= game.maxStake;
  const valid = lineValid(game, numbers, bonus) && stakeValid;
  const total = slip.reduce((s, l) => s + l.stake, 0);
  const buyLines = slip.length ? slip : valid ? [{ numbers: [...numbers].sort((a, b) => a - b), bonus: bonus ?? undefined, stake: effectiveStake }] : [];
  const buyTotal = buyLines.reduce((s, l) => s + l.stake, 0);
  const shortfall = user ? Math.max(0, buyTotal - user.cash) : 0;

  function toggle(x: number) {
    setHint(null);
    setNumbers((cur) => {
      if (cur.includes(x)) return cur.filter((y) => y !== x);
      if (cur.length >= game.pickMax) {
        setHint(`You can pick up to ${game.pickMax} number${game.pickMax > 1 ? "s" : ""}. Tap one to remove it first.`);
        return cur;
      }
      return [...cur, x];
    });
  }

  function doQuickPick() {
    const qp = quickPick(game, Math.random, qpCount);
    setNumbers(qp.numbers);
    setBonus(qp.bonus ?? null);
    setHint(null);
  }

  function clear() {
    setNumbers([]);
    setBonus(null);
    setHint(null);
  }

  function addLine() {
    if (!valid) return;
    if (slip.length >= MAX_LINES) {
      setHint(`A ticket can have up to ${MAX_LINES} lines.`);
      return;
    }
    setSlip((s) => [...s, { numbers: [...numbers].sort((a, b) => a - b), bonus: bonus ?? undefined, stake: effectiveStake }]);
    clear();
  }

  async function buy() {
    setError(null);
    if (!user) {
      openAuth("login");
      return;
    }
    if (buyLines.length === 0) {
      setError("Pick your numbers first, or add a line to your slip.");
      return;
    }
    setBusy(true);
    try {
      const t = await buyTicket(game.slug, buyLines);
      setReceipt(t);
      setSlip([]);
      clear();
      toast({ tone: "success", title: "Ticket bought", body: `Ticket #${t.id} is in draw ${drawId(game, t.drawNo)}.` });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "We couldn't place your ticket. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const gridCols = "grid-cols-7 sm:grid-cols-10";
  const prize = n == null ? null : headlinePrize(game, n);

  return (
    <>
      {/* Draw header */}
      <div className="bg-ink-900 text-white">
        <div className="container-tbt flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
          <div>
            <p className="text-sm text-white/80">Playing for draw</p>
            <p className="font-mono text-lg font-semibold">{n == null ? "…" : drawId(game, n)}</p>
            <p className="text-sm text-white/85">{n == null ? " " : fmtDateTime(drawTime(game, n))}</p>
          </div>
          <div>
            <p className="mb-1 text-sm text-white/80">Sales close in</p>
            <CountdownBoxes target={n == null ? null : salesCloseAt(game, n)} size="sm" />
          </div>
          <div>
            <p className="text-sm text-white/80">{prize?.label ?? "Top prize"}</p>
            <p className="font-display text-3xl font-bold text-green-wash">{prize ? naira(prize.amount) : "—"}</p>
          </div>
        </div>
      </div>

      <div className="container-tbt grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        {/* Builder */}
        <section aria-labelledby="pick-heading" className="rounded-2xl bg-white p-4 shadow-card sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="pick-heading" className="text-2xl">
                Pick your numbers
              </h2>
              <p className="mt-1 text-ink-700">{pickInstruction(game)}</p>
            </div>
            <p className="rounded-full bg-paper px-3 py-1.5 text-sm font-semibold" aria-live="polite">
              {numbers.length} / {game.pickMax === game.pickMin ? game.pickMin : `${game.pickMin}–${game.pickMax}`} picked
            </p>
          </div>

          <fieldset className="mt-5">
            <legend className="sr-only">Main numbers, 1 to {game.pool}</legend>
            <div className={`grid max-w-2xl gap-1.5 ${gridCols}`}>
              {Array.from({ length: game.pool }, (_, i) => i + 1).map((x) => {
                const on = numbers.includes(x);
                return (
                  <button
                    key={x}
                    type="button"
                    onClick={() => toggle(x)}
                    aria-pressed={on}
                    aria-label={`Number ${x}`}
                    className={`aspect-square min-h-11 rounded-xl font-mono text-[15px] font-semibold tabular-nums transition-colors sm:text-base ${
                      on ? "bg-willow text-white ring-2 ring-green-core ring-offset-1" : "bg-paper text-ink-900 ring-1 ring-inset ring-ink-300 hover:bg-green-wash/40 hover:ring-green-deep"
                    }`}
                  >
                    {pad(x)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {game.bonus && (
            <fieldset className="mt-6">
              <legend className="mb-2 font-semibold">
                Pick 1 {game.bonus.name} <span className="font-normal text-ink-600">(1–{game.bonus.pool})</span>
              </legend>
              <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                {Array.from({ length: game.bonus.pool }, (_, i) => i + 1).map((x) => {
                  const on = bonus === x;
                  return (
                    <button
                      key={x}
                      type="button"
                      onClick={() => setBonus(on ? null : x)}
                      aria-pressed={on}
                      aria-label={`${game.bonus!.name} ${x}`}
                      className={`aspect-square min-h-11 rounded-full font-mono font-semibold tabular-nums transition-colors ${
                        on ? "bg-green-wash text-willow ring-2 ring-green-core" : "bg-paper ring-1 ring-inset ring-ink-300 hover:bg-green-wash/40"
                      }`}
                    >
                      {pad(x)}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {hint && (
            <p role="status" className="mt-4 flex items-center gap-2 rounded-xl bg-pending-bg px-3 py-2 text-sm font-medium text-pending">
              <Info weight="fill" className="size-4 shrink-0" aria-hidden /> {hint}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {game.pickMin !== game.pickMax && (
              <label className="flex items-center gap-2 text-sm font-semibold">
                Quick pick
                <select
                  value={qpCount}
                  onChange={(e) => setQpCount(Number(e.target.value))}
                  className="min-h-11 rounded-full border-2 border-ink-300 bg-white px-3 font-semibold"
                  aria-label="How many numbers to quick pick"
                >
                  {Array.from({ length: game.pickMax - game.pickMin + 1 }, (_, i) => game.pickMin + i).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <Button variant="outline" size="md" onClick={doQuickPick}>
              <Shuffle weight="bold" className="size-4" aria-hidden /> Quick pick
            </Button>
            <Button variant="ghost" onClick={clear} disabled={numbers.length === 0 && bonus == null}>
              <Eraser weight="bold" className="size-4" aria-hidden /> Clear
            </Button>
          </div>

          <fieldset className="mt-6 border-t border-ink-300/60 pt-5">
            <legend className="sr-only">Stake per line</legend>
            <p className="font-semibold">Stake per line</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {game.stakes.map((s) => {
                const on = !usingCustom && stake === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setStake(s);
                      setUsingCustom(false);
                    }}
                    aria-pressed={on}
                    className={`min-h-11 rounded-full px-4 font-semibold transition-colors ${on ? "bg-green-deep text-white" : "border-2 border-ink-300 hover:border-green-deep"}`}
                  >
                    {naira(s)}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setUsingCustom(true)}
                aria-pressed={usingCustom}
                className={`min-h-11 rounded-full px-4 font-semibold transition-colors ${usingCustom ? "bg-green-deep text-white" : "border-2 border-ink-300 hover:border-green-deep"}`}
              >
                Other
              </button>
            </div>
            {usingCustom && (
              <div className="mt-3 max-w-xs">
                <label htmlFor="custom-stake" className="text-sm font-semibold">
                  Your stake (₦{game.minStake.toLocaleString("en-NG")}–₦{game.maxStake.toLocaleString("en-NG")})
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-semibold text-ink-700">₦</span>
                  <input
                    id="custom-stake"
                    inputMode="numeric"
                    value={custom}
                    onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))}
                    className="min-h-12 w-full rounded-xl border-2 border-ink-300 pl-9 pr-4 font-mono focus:border-green-deep focus:outline-none"
                    aria-invalid={custom !== "" && !stakeValid}
                    autoFocus
                  />
                </div>
                {custom !== "" && !stakeValid && <p className="mt-1 text-sm font-medium text-void">Enter a whole amount between {naira(game.minStake)} and {naira(game.maxStake)}.</p>}
              </div>
            )}
          </fieldset>

          <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-h-11">
              {numbers.length > 0 ? (
                <>
                  <BallRow numbers={[...numbers].sort((a, b) => a - b)} bonus={bonus ?? undefined} bonusName={game.bonus?.name} size="sm" tone="pick" />
                  {valid && <p className="mt-1.5 text-sm text-ink-700">{lineTopPrize(game, numbers, effectiveStake)}</p>}
                </>
              ) : (
                <p className="pt-2.5 text-sm text-ink-600">Your line will show here.</p>
              )}
            </div>
            <Button onClick={addLine} disabled={!valid} className="shrink-0">
              <Plus weight="bold" className="size-4" aria-hidden /> Add to slip
            </Button>
          </div>
        </section>

        {/* Bet slip */}
        <aside aria-labelledby="slip-heading" className="rounded-2xl bg-white shadow-card lg:sticky lg:top-24">
          <div className="flex items-center justify-between rounded-t-2xl bg-willow px-5 py-4 text-white">
            <h2 id="slip-heading" className="flex items-center gap-2 text-xl">
              <TicketIcon weight="fill" className="size-6 text-green-wash" aria-hidden /> Bet slip
            </h2>
            <span className="text-sm text-white/85">
              Closes in <InlineCountdown game={game} className="font-mono font-semibold text-white" />
            </span>
          </div>
          <div className="p-5">
            {slip.length === 0 ? (
              <p className="text-sm text-ink-600">No lines yet. Pick your numbers and tap “Add to slip”, or buy your current line straight away.</p>
            ) : (
              <ol className="space-y-3">
                {slip.map((l, i) => (
                  <li key={i} className="flex items-start justify-between gap-3 border-b border-ink-300/60 pb-3">
                    <div>
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-600">
                        Line {i + 1} · {naira(l.stake)}
                      </p>
                      <BallRow numbers={l.numbers} bonus={l.bonus} bonusName={game.bonus?.name} size="xs" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setSlip((s) => s.filter((_, j) => j !== i))}
                      className="grid size-11 shrink-0 place-items-center rounded-full text-ink-600 hover:bg-void-bg hover:text-void"
                      aria-label={`Remove line ${i + 1}`}
                    >
                      <Trash className="size-5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ol>
            )}

            <dl className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-600">Lines</dt>
                <dd className="font-semibold">{buyLines.length}</dd>
              </div>
              <div className="flex justify-between text-base">
                <dt className="font-semibold">Total stake</dt>
                <dd className="font-mono font-semibold">{naira(slip.length ? total : buyTotal)}</dd>
              </div>
              {ready && user && (
                <div className="flex justify-between">
                  <dt className="text-ink-600">Cash balance</dt>
                  <dd className="font-mono">{naira(user.cash)}</dd>
                </div>
              )}
            </dl>

            {error && (
              <p role="alert" className="mt-4 flex gap-2 rounded-xl bg-void-bg px-3 py-2 text-sm font-medium text-void">
                <WarningCircle weight="fill" className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
              </p>
            )}

            <div className="mt-5 grid gap-2">
              {!ready ? (
                <span className="h-13 animate-pulse rounded-full bg-paper" aria-hidden />
              ) : !user ? (
                <>
                  <Button size="lg" onClick={() => openAuth("login")}>
                    Log in to buy
                  </Button>
                  <Button variant="outline" onClick={() => openAuth("register")}>
                    Create an account
                  </Button>
                </>
              ) : shortfall > 0 ? (
                <>
                  <p className="text-sm text-ink-700">You need {naira(shortfall)} more to buy this ticket.</p>
                  <ButtonLink href="/account/wallet" size="lg">
                    Deposit
                  </ButtonLink>
                </>
              ) : (
                <Button size="lg" onClick={buy} loading={busy} disabled={buyLines.length === 0}>
                  Buy ticket{buyLines.length > 0 ? ` · ${naira(buyTotal)}` : ""}
                </Button>
              )}
            </div>
            <p className="mt-4 text-xs text-ink-600">18+ only. Tickets can&apos;t be cancelled once bought. Play responsibly.</p>
          </div>
        </aside>
      </div>

      {/* Mobile quick bar */}
      {buyLines.length > 0 && (
        <div className="sticky bottom-0 z-30 border-t border-ink-300 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-ink-600">
                {buyLines.length} line{buyLines.length > 1 ? "s" : ""}
              </p>
              <p className="font-mono text-lg font-semibold">{naira(buyTotal)}</p>
            </div>
            <a href="#slip-heading" className="font-semibold text-green-deep underline underline-offset-2">
              Review slip
            </a>
          </div>
        </div>
      )}

      <Modal open={receipt != null} onClose={() => setReceipt(null)} title="Your ticket is in" size="sm">
        {receipt && (
          <div className="mt-4">
            <p className="text-ink-700">Good luck. Your receipt is saved in My Tickets.</p>
            <div className="mx-auto mt-5 max-w-xs">
              <Receipt drawLabel={drawId(game, receipt.drawNo)} ticketId={receipt.id}>
                <ReceiptRow label="GAME" value={game.name.toUpperCase()} />
                <ReceiptRow label="DRAW" value={fmtDateTime(drawTime(game, receipt.drawNo)).replace(" WAT", "")} />
                {receipt.lines.map((l, i) => (
                  <div key={i} className="mt-1">
                    <p className="text-ink-600">LINE {i + 1}</p>
                    <p className="font-semibold">
                      {l.numbers.map((x) => pad(x)).join(" ")}
                      {l.bonus != null ? ` + ${pad(l.bonus)}` : ""}
                      <span className="float-right">{naira(l.stake)}</span>
                    </p>
                  </div>
                ))}
                <ReceiptRow label="TOTAL" value={naira(receipt.total)} />
              </Receipt>
            </div>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <Button onClick={() => setReceipt(null)}>Play again</Button>
              <Link href="/account/tickets" className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-ink-900 px-5 font-semibold hover:bg-ink-900 hover:text-white">
                My tickets
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
