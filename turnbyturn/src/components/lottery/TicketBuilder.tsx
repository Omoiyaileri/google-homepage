"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Info, Plus, Trash, WarningCircle } from "@phosphor-icons/react";
import { useDemo } from "@/lib/demo/store";
import { ApiError, buyTicket } from "@/lib/demo/api";
import type { Ticket } from "@/lib/demo/types";
import { useNow } from "@/lib/hooks";
import { drawId, drawTime, getGame, headlinePrize, openDrawNo, pickInstruction, quickPick, type Game, type Line } from "@/lib/games";
import { fmtDateTime, fmtPhone, naira, pad } from "@/lib/format";
import { useUi } from "@/components/providers/Providers";
import { BallRow } from "@/components/ui/Ball";
import { InlineCountdown } from "@/components/ui/Countdown";
import { Modal } from "@/components/ui/Modal";
import { Receipt, ReceiptRow } from "@/components/ui/Receipt";
import { GameLogo } from "./GameLogo";
import { RulesPanel } from "./RulesPanel";

const MAX_LINES = 10;

function lineValid(game: Game, numbers: number[], bonus: number | null) {
  return numbers.length >= game.pickMin && numbers.length <= game.pickMax && (!game.bonus || bonus != null);
}

export function TicketBuilder({ slug }: { slug: string }) {
  const game = getGame(slug)!;
  const { ready, user } = useDemo();
  const { openAuth, toast } = useUi();
  const now = useNow();
  const n = now == null ? null : openDrawNo(game, now);

  const [numbers, setNumbers] = useState<number[]>([]);
  const [bonus, setBonus] = useState<number | null>(null);
  const [pickType, setPickType] = useState<"manual" | "qp">("manual");
  const [qpCount, setQpCount] = useState(game.kind === "keno" ? 5 : game.pickMin);
  const [stake, setStake] = useState<number>(game.stakes[0]);
  const [custom, setCustom] = useState("");
  const [usingCustom, setUsingCustom] = useState(false);
  const [slip, setSlip] = useState<Line[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Ticket | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);

  const effectiveStake = usingCustom ? Number(custom) : stake;
  const stakeValid = Number.isInteger(effectiveStake) && effectiveStake >= game.minStake && effectiveStake <= game.maxStake;
  const valid = lineValid(game, numbers, bonus) && stakeValid;
  const current: Line | null = valid ? { numbers: [...numbers].sort((a, b) => a - b), bonus: bonus ?? undefined, stake: effectiveStake } : null;
  const buyLines = slip.length ? slip : current ? [current] : [];
  const buyTotal = buyLines.reduce((s, l) => s + l.stake, 0);
  const played = user && n != null ? user.tickets.filter((t) => t.gameSlug === game.slug && t.drawNo === n).length : 0;
  const prize = n == null ? null : headlinePrize(game, n);

  function toggle(x: number) {
    setHint(null);
    setPickType("manual");
    setNumbers((cur) => {
      if (cur.includes(x)) return cur.filter((y) => y !== x);
      if (cur.length >= game.pickMax) {
        setHint(`You can pick up to ${game.pickMax} number${game.pickMax > 1 ? "s" : ""}. Tap one to remove it first.`);
        return cur;
      }
      return [...cur, x];
    });
  }

  function doQuickPick(count = qpCount) {
    const qp = quickPick(game, Math.random, count);
    setNumbers(qp.numbers);
    setBonus(qp.bonus ?? null);
    setPickType("qp");
    setHint(null);
  }

  function clear() {
    setNumbers([]);
    setBonus(null);
    setHint(null);
    setPickType("manual");
  }

  function addBet() {
    setError(null);
    if (!current) {
      setHint(stakeValid ? pickInstruction(game) : `Enter a stake between ${naira(game.minStake)} and ${naira(game.maxStake)}.`);
      return;
    }
    if (slip.length >= MAX_LINES) {
      setHint(`A ticket can have up to ${MAX_LINES} lines.`);
      return;
    }
    setSlip((s) => [...s, current]);
    clear();
  }

  async function buy() {
    setError(null);
    if (!user) {
      openAuth("login");
      return;
    }
    if (buyLines.length === 0) {
      setHint(pickInstruction(game));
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

  const cell = (on: boolean, round = false) =>
    `grid aspect-square min-h-10 place-items-center ${round ? "rounded-full" : "rounded-md"} border font-mono text-[15px] tabular-nums transition-colors ${
      on ? "border-green-deep bg-green-deep font-semibold text-white" : "border-ink-300 bg-white text-ink-600 hover:border-green-deep hover:text-ink-900"
    }`;

  return (
    <>
      {/* Game bar */}
      <div className="bg-willow text-white">
        <div className="container-tbt flex h-16 items-center justify-between gap-3">
          <Link href="/lottery" className="grid size-11 place-items-center rounded-full text-green-wash hover:bg-white/10" aria-label="Back to lottery games">
            <ArrowLeft weight="bold" className="size-6" aria-hidden />
          </Link>
          <GameLogo game={game} tone="dark" className="h-12 w-auto" />
          <div className="min-w-24 text-right text-sm leading-tight">
            {ready && user ? (
              <>
                <p className="font-mono">{fmtPhone(user.phone).replace("+234 ", "0")}</p>
                <p className="font-mono font-semibold">{naira(user.cash)}</p>
              </>
            ) : ready ? (
              <button type="button" onClick={() => openAuth("login")} className="rounded-full bg-green-wash px-4 py-1.5 font-bold text-willow">
                Login
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Draw strip */}
      <div className="bg-green-deep text-white">
        <div className="container-tbt flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5 text-sm">
          <span className="inline-flex items-center gap-3 rounded-md bg-white/12 py-1 pl-3 pr-1">
            <span className="leading-tight">
              <span className="block font-semibold">Played Ticket</span>
              <span className="block text-[11px] uppercase text-white/80">For this draw</span>
            </span>
            <span className="grid min-w-8 place-items-center rounded bg-white px-2 py-1 font-mono font-bold text-willow">{played}</span>
          </span>
          <span>
            Draw <strong className="font-mono">{n == null ? "…" : drawId(game, n)}</strong> · {n == null ? "" : fmtDateTime(drawTime(game, n))}
          </span>
          <span>
            Sales close in <InlineCountdown game={game} className="font-mono font-semibold" />
          </span>
          <span>
            {prize?.label ?? "Top prize"} <strong className="font-display text-base">{prize ? naira(prize.amount) : "—"}</strong>
          </span>
        </div>
      </div>

      {/* Play area */}
      <section aria-labelledby="pick-heading" className="bg-white pb-32">
        <div className="mx-auto max-w-5xl px-4 pt-6">
          <h2 id="pick-heading" className="sr-only">
            Pick your numbers
          </h2>
          <p className="text-center text-[15px] text-ink-900">To play, {pickInstruction(game).charAt(0).toLowerCase() + pickInstruction(game).slice(1)}</p>

          <div className={`mt-5 flex flex-col items-center justify-center gap-5 ${game.bonus ? "md:flex-row md:items-start" : ""}`}>
            <fieldset className="w-full max-w-md">
              <legend className="sr-only">Main numbers, 1 to {game.pool}</legend>
              <div className={`grid gap-1.5 ${game.pool > 49 ? "grid-cols-8 sm:grid-cols-10" : "grid-cols-7"}`}>
                {Array.from({ length: game.pool }, (_, i) => i + 1).map((x) => (
                  <button key={x} type="button" onClick={() => toggle(x)} aria-pressed={numbers.includes(x)} aria-label={`Number ${x}`} className={cell(numbers.includes(x))}>
                    {pad(x)}
                  </button>
                ))}
              </div>
            </fieldset>
            {game.bonus && (
              <>
                <span className="grid size-7 shrink-0 place-items-center self-center rounded-full bg-green-deep text-white" aria-hidden>
                  <Plus weight="bold" className="size-4" />
                </span>
                <fieldset className="w-full max-w-[16rem]">
                  <legend className="mb-1.5 text-center text-sm font-semibold text-ink-700">{game.bonus.name}</legend>
                  <div className="grid grid-cols-5 gap-1.5">
                    {Array.from({ length: game.bonus.pool }, (_, i) => i + 1).map((x) => (
                      <button
                        key={x}
                        type="button"
                        onClick={() => {
                          setBonus(bonus === x ? null : x);
                          setPickType("manual");
                        }}
                        aria-pressed={bonus === x}
                        aria-label={`${game.bonus!.name} ${x}`}
                        className={cell(bonus === x, true)}
                      >
                        {pad(x)}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            )}
          </div>

          {hint && (
            <p role="status" className="mx-auto mt-4 flex max-w-xl items-center justify-center gap-2 rounded-md bg-pending-bg px-3 py-2 text-sm font-medium text-pending">
              <Info weight="fill" className="size-4 shrink-0" aria-hidden /> {hint}
            </p>
          )}

          <div className="mt-8 text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-ink-900">Pick Type</p>
            <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={clear}
                aria-pressed={pickType === "manual"}
                className={`min-h-10 w-24 rounded-md border-2 font-semibold transition-colors ${pickType === "manual" ? "border-green-deep bg-green-deep text-white" : "border-green-deep text-green-deep hover:bg-green-wash/40"}`}
              >
                Manual
              </button>
              <button
                type="button"
                onClick={() => doQuickPick()}
                aria-pressed={pickType === "qp"}
                className={`min-h-10 w-24 rounded-md border-2 font-semibold transition-colors ${pickType === "qp" ? "border-green-deep bg-green-deep text-white" : "border-green-deep text-green-deep hover:bg-green-wash/40"}`}
              >
                QP
              </button>
              {game.pickMin !== game.pickMax && (
                <label className="flex items-center gap-2 text-sm text-ink-700">
                  numbers
                  <select
                    value={qpCount}
                    onChange={(e) => {
                      const c = Number(e.target.value);
                      setQpCount(c);
                      if (pickType === "qp") doQuickPick(c);
                    }}
                    className="min-h-10 rounded-md border-2 border-ink-300 bg-white px-2 font-semibold"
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
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-ink-900">Bet Amount</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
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
                    className={`min-h-10 w-24 rounded-md border-2 font-semibold transition-colors ${on ? "border-green-deep bg-green-deep text-white" : "border-green-deep text-green-deep hover:bg-green-wash/40"}`}
                  >
                    {naira(s)}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setUsingCustom(true)}
                aria-pressed={usingCustom}
                className={`min-h-10 w-24 rounded-md border-2 font-semibold transition-colors ${usingCustom ? "border-green-deep bg-green-deep text-white" : "border-green-deep text-green-deep hover:bg-green-wash/40"}`}
              >
                Other
              </button>
            </div>
            {usingCustom && (
              <div className="mx-auto mt-3 max-w-xs text-left">
                <label htmlFor="custom-stake" className="text-sm font-semibold">
                  Your stake ({naira(game.minStake)}–{naira(game.maxStake)})
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-semibold text-ink-700">₦</span>
                  <input
                    id="custom-stake"
                    inputMode="numeric"
                    value={custom}
                    onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))}
                    className="min-h-11 w-full rounded-md border-2 border-ink-300 pl-8 pr-3 font-mono focus:border-green-deep focus:outline-none"
                    aria-invalid={custom !== "" && !stakeValid}
                    autoFocus
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-center">
            <button type="button" onClick={() => setRulesOpen(true)} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-green-core/50 bg-green-wash/40 px-4 text-[15px] text-ink-900 hover:bg-green-wash/70">
              <Info weight="fill" className="size-5 text-green-deep" aria-hidden /> Rules To Play <strong>{game.name}</strong>
            </button>
          </div>

          {slip.length > 0 && (
            <div className="mx-auto mt-8 max-w-xl rounded-xl border border-ink-300/70">
              <p className="border-b border-ink-300/70 px-4 py-2.5 font-semibold">Your bets ({slip.length})</p>
              <ol>
                {slip.map((l, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 border-b border-ink-300/50 px-4 py-2.5 last:border-0">
                    <BallRow numbers={l.numbers} bonus={l.bonus} bonusName={game.bonus?.name} size="xs" />
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-sm">{naira(l.stake)}</span>
                      <button
                        type="button"
                        onClick={() => setSlip((s) => s.filter((_, j) => j !== i))}
                        className="grid size-10 place-items-center rounded-full text-ink-600 hover:bg-void-bg hover:text-void"
                        aria-label={`Remove bet ${i + 1}`}
                      >
                        <Trash className="size-5" aria-hidden />
                      </button>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {error && (
            <p role="alert" className="mx-auto mt-6 flex max-w-xl gap-2 rounded-md bg-void-bg px-3 py-2 text-sm font-medium text-void">
              <WarningCircle weight="fill" className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
            </p>
          )}
        </div>
      </section>

      {/* Bottom bar: ADD BET | ₦ BUY */}
      <div className="sticky bottom-0 z-30 bg-willow/95 py-2 backdrop-blur">
        <div className="mx-auto flex max-w-md overflow-hidden rounded-md shadow-lift">
          <button
            type="button"
            onClick={addBet}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 bg-green-deep font-semibold uppercase tracking-wide text-white hover:bg-[#00694a]"
          >
            Add Bet
            <span className="grid size-6 place-items-center rounded-full bg-green-wash text-xs font-bold text-willow">{slip.length}</span>
          </button>
          <span className="w-px bg-willow" aria-hidden />
          <button
            type="button"
            onClick={buy}
            disabled={busy}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 bg-green-deep font-semibold text-white hover:bg-[#00694a] disabled:opacity-60"
          >
            <span className="font-mono text-lg">{naira(buyTotal, { kobo: true })}</span>
            <span className="uppercase tracking-wide">{busy ? "Buying…" : ready && !user ? "Login" : "Buy"}</span>
          </button>
        </div>
      </div>

      <Modal open={rulesOpen} onClose={() => setRulesOpen(false)} title={`Rules to play ${game.name}`} size="lg">
        <div className="mt-4">
          <RulesPanel game={game} />
        </div>
      </Modal>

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
              <button type="button" onClick={() => setReceipt(null)} className="inline-flex min-h-11 items-center justify-center rounded-full bg-green-deep px-5 font-semibold text-white hover:bg-willow">
                Play again
              </button>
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
