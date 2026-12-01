"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowsClockwise, Info, Minus, Plus } from "@phosphor-icons/react";
import { DEMO_CREDITS, evaluateGrid, getCasinoGame, LINE_BETS, PAYLINES, SYMBOL_PAYS, spinGrid } from "@/lib/casino";
import { ApiError, casinoRound } from "@/lib/demo/api";
import { useDemo } from "@/lib/demo/store";
import { naira } from "@/lib/format";
import { useUi } from "@/components/providers/Providers";
import { Button } from "@/components/ui/Button";
import { SymbolIcon } from "./CasinoArt";

const REEL_STOP_MS = [700, 1000, 1300];

export function SlotMachine({ slug }: { slug: string }) {
  const game = getCasinoGame(slug)!;
  const { ready, user } = useDemo();
  const { openAuth, toast } = useUi();
  const [mode, setMode] = useState<"demo" | "real">("demo");
  const [demoCredits, setDemoCredits] = useState(DEMO_CREDITS);
  const [betIndex, setBetIndex] = useState(1);
  const [grid, setGrid] = useState<number[][]>([
    [3, 0, 4],
    [5, 0, 2],
    [4, 0, 5],
  ]);
  const [spinning, setSpinning] = useState<boolean[]>([false, false, false]);
  const [result, setResult] = useState<{ win: number; lines: number[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const lineBet = LINE_BETS[betIndex];
  const totalBet = lineBet * PAYLINES.length;
  const balance = mode === "demo" ? demoCredits : (user?.cash ?? 0);
  const busy = spinning.some(Boolean);
  const winCells = new Set<string>();
  result?.lines.forEach((li) => PAYLINES[li].forEach((row, reel) => winCells.add(`${reel}-${row}`)));

  function spin() {
    if (busy) return;
    setError(null);
    if (mode === "real" && !user) {
      openAuth("login");
      return;
    }
    if (totalBet > balance) {
      setError(mode === "demo" ? "Out of demo credits. Reset them to keep playing." : `You need ${naira(totalBet - balance)} more. Deposit or lower your bet.`);
      return;
    }
    const next = spinGrid(Math.random);
    const outcome = evaluateGrid(next, lineBet);
    if (mode === "real") {
      try {
        casinoRound(game.name, totalBet, outcome.win);
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "The spin didn't go through.");
        return;
      }
    } else {
      setDemoCredits((c) => c - totalBet);
    }
    setResult(null);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSpinning([true, true, true]);
    REEL_STOP_MS.forEach((ms, reel) => {
      timers.current.push(
        window.setTimeout(() => {
          setGrid((g) => g.map((col, i) => (i === reel ? next[reel] : col)));
          setSpinning((s) => s.map((v, i) => (i === reel ? false : v)));
          if (reel === 2) {
            setResult(outcome);
            if (mode === "demo" && outcome.win) setDemoCredits((c) => c + outcome.win);
            if (outcome.win >= totalBet * 10) toast({ tone: "success", title: `${game.name}: you won ${naira(outcome.win)}`, body: mode === "real" ? "Added to your cash balance." : "Demo credits added." });
          }
        }, reduced ? 50 * (reel + 1) : ms),
      );
    });
  }

  const [top, bottom, accent] = game.colors;

  if (game.launchUrl) {
    return (
      <iframe
        src={game.launchUrl}
        title={game.name}
        className="aspect-video w-full rounded-2xl border-0 bg-ink-900 shadow-card"
        allow="autoplay; fullscreen"
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label="Play mode" className="inline-flex rounded-full bg-white p-1 shadow-card">
          {(["demo", "real"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              disabled={busy}
              onClick={() => {
                setMode(m);
                setResult(null);
                setError(null);
              }}
              className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors ${mode === m ? "bg-green-deep text-white" : "text-ink-700 hover:text-ink-900"}`}
            >
              {m === "demo" ? "Free demo" : "Play with wallet"}
            </button>
          ))}
        </div>
        <p className="text-sm text-ink-700">
          {mode === "demo" ? "Demo credits" : "Cash balance"}:{" "}
          <strong className="font-mono text-base text-ink-900">{mode === "real" && !ready ? "…" : mode === "real" && !user ? "Log in" : naira(balance)}</strong>
        </p>
      </div>

      <div className="rounded-[1.75rem] p-3 shadow-lift sm:p-4" style={{ background: `linear-gradient(160deg, ${top}, ${bottom})` }}>
        <div className="flex items-center justify-between px-2 pb-3 text-white">
          <p className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">{game.name}</p>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: accent }}>
            5 lines · 3 reels
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-ink-900/40 p-2 sm:gap-3 sm:p-3" aria-live="polite" aria-label="Reels">
          {grid.map((col, reel) => (
            <div key={reel} className="relative overflow-hidden rounded-xl bg-white">
              {spinning[reel] ? (
                <div className="animate-[reel_0.25s_linear_infinite]" aria-hidden>
                  {[0, 1, 2, 3, 4, 5].map((k) => (
                    <div key={k} className="grid aspect-square place-items-center p-[18%] opacity-70 blur-[1px]">
                      <SymbolIcon name={game.symbols[(k + reel * 2) % 6]} className="h-full w-full" color={top} />
                    </div>
                  ))}
                </div>
              ) : (
                col.map((sym, row) => {
                  const hit = winCells.has(`${reel}-${row}`);
                  return (
                    <div
                      key={row}
                      className={`grid aspect-square place-items-center border-b border-ink-300/50 p-[18%] last:border-b-0 ${hit ? "animate-pulse bg-sun/60" : ""}`}
                    >
                      <SymbolIcon name={game.symbols[sym]} className="h-full w-full animate-ball-in" color={sym === 0 ? "#009966" : sym === 1 ? "#005c3d" : top} />
                      <span className="sr-only">{game.symbols[sym]}</span>
                    </div>
                  );
                })
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 grid min-h-14 place-items-center rounded-xl bg-ink-900/30 px-4 text-center text-white" aria-live="polite">
          {busy ? (
            <p className="font-semibold">Spinning…</p>
          ) : result ? (
            result.win > 0 ? (
              <p className="font-display text-2xl font-bold" style={{ color: accent }}>
                WIN {naira(result.win)}
              </p>
            ) : (
              <p className="font-semibold text-white/85">No win this round.</p>
            )
          ) : (
            <p className="font-semibold text-white/85">Match 3 symbols on any of the 5 lines</p>
          )}
        </div>

        <div className="mt-3 flex flex-col items-stretch gap-3 px-1 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
          <div className="flex items-center justify-center gap-2 text-white">
            <button
              type="button"
              onClick={() => setBetIndex((i) => Math.max(0, i - 1))}
              disabled={busy || betIndex === 0}
              className="grid size-11 place-items-center rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40"
              aria-label="Lower bet"
            >
              <Minus weight="bold" className="size-4" aria-hidden />
            </button>
            <div className="min-w-28 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">Total bet</p>
              <p className="font-mono text-lg font-semibold">{naira(totalBet)}</p>
            </div>
            <button
              type="button"
              onClick={() => setBetIndex((i) => Math.min(LINE_BETS.length - 1, i + 1))}
              disabled={busy || betIndex === LINE_BETS.length - 1}
              className="grid size-11 place-items-center rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40"
              aria-label="Raise bet"
            >
              <Plus weight="bold" className="size-4" aria-hidden />
            </button>
          </div>
          <Button variant="accent" size="lg" onClick={spin} disabled={busy} className="min-w-40 w-full min-[420px]:w-auto">
            <ArrowsClockwise weight="bold" className={`size-5 ${busy ? "animate-spin" : ""}`} aria-hidden /> {busy ? "Spinning" : "Spin"}
          </Button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-void-bg px-4 py-3 text-sm font-medium text-void">
          {error}{" "}
          {mode === "demo" && (
            <button type="button" className="font-semibold underline" onClick={() => { setDemoCredits(DEMO_CREDITS); setError(null); }}>
              Reset demo credits
            </button>
          )}
        </p>
      )}

      <details className="group mt-4 rounded-2xl bg-white p-5 shadow-card">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold [&::-webkit-details-marker]:hidden">
          <Info weight="fill" className="size-5 text-green-deep" aria-hidden /> Paytable &amp; rules
        </summary>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {game.symbols.map((s, i) => (
            <div key={s} className="flex items-center gap-3 rounded-xl bg-paper p-3">
              <SymbolIcon name={s} className="size-9 shrink-0" color={i === 0 ? "#009966" : i === 1 ? "#005c3d" : top} />
              <div>
                <p className="text-xs text-ink-600">3 in a line</p>
                <p className="font-mono font-semibold">{SYMBOL_PAYS[i]}× line bet</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-700">
          5 paylines: top, middle, bottom and two diagonals. Total bet = line bet × 5. Wins on different lines add up. Return to player about 95%. Demo play uses free
          credits; wallet play uses your (simulated) cash balance.
        </p>
      </details>
    </div>
  );
}
