"use client";

import Link from "next/link";
import { ArrowRight, Gift, HandCoins, Lightning, SoccerBall, Ticket, CheckCircle, Receipt as ReceiptIcon } from "@phosphor-icons/react";
import { useNow } from "@/lib/hooks";
import { useDemo } from "@/lib/demo/store";
import { useUi } from "@/components/providers/Providers";
import { drawId, drawResult, drawStats, drawTime, GAMES, getGame, headlinePrize, lastDrawNo, openDrawNo } from "@/lib/games";
import { fmtDateTime, fmtTime, fmtWeekday, int, naira } from "@/lib/format";
import { BallRow } from "@/components/ui/Ball";
import { Button, ButtonLink } from "@/components/ui/Button";
import { GameCountdown } from "@/components/ui/Countdown";
import { DotClover, RingPattern } from "@/components/brand/Patterns";
import { GameArt } from "@/components/lottery/GameArt";

export function SectionHeading({ title, action, sub, tone = "light" }: { title: string; action?: { href: string; label: string }; sub?: string; tone?: "light" | "dark" }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-3xl sm:text-4xl">{title}</h2>
        {sub && <p className={`mt-2 max-w-2xl ${tone === "dark" ? "text-white/85" : "text-ink-600"}`}>{sub}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-semibold ${tone === "dark" ? "text-green-wash hover:bg-white/10" : "text-green-deep hover:bg-green-wash/40"}`}
        >
          {action.label} <ArrowRight weight="bold" className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

/** Live panel for the 5-minute game: last draw's numbers and the next draw countdown. */
export function QuickTurnLive() {
  const game = getGame("quick-turn")!;
  const now = useNow();
  const last = now == null ? null : lastDrawNo(game, now);
  const next = now == null ? null : openDrawNo(game, now);
  const result = last == null ? null : drawResult(game, last);

  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-ink-900 p-6 text-white sm:p-8">
      <RingPattern id="qt-rings" className="absolute inset-0 -z-10 text-green-core" opacity={0.12} />
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-green-wash">
            <Lightning weight="fill" className="size-4" aria-hidden /> Live · every 5 minutes
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl">Quick Turn</h2>
          <p className="mt-1 text-white/85">
            {last == null ? "Loading the latest draw…" : `Draw ${drawId(game, last)} · ${fmtTime(drawTime(game, last))} WAT`}
          </p>
          <div className="mt-5 min-h-[6.5rem]" aria-live="polite">
            {result && (
              <div key={last} className="flex flex-wrap gap-1.5">
                <BallRow numbers={result.numbers} size="sm" tone="dark" animate />
              </div>
            )}
          </div>
        </div>
        <div className="rounded-2xl bg-white/6 p-5 lg:w-80">
          <p className="text-sm font-semibold uppercase tracking-wide text-white/80">Next draw {next != null && <span className="font-mono normal-case text-green-wash">{drawId(game, next)}</span>}</p>
          <div className="mt-3">
            <GameCountdown game={game} />
          </div>
          <ButtonLink href="/lottery/quick-turn" variant="accent" className="mt-5 w-full">
            Play Quick Turn
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/** Flat jackpot band (no gold, no metallics): Turn 5's estimated jackpot in digit tiles. */
export function JackpotBand() {
  const game = getGame("turn-5")!;
  const now = useNow(30_000);
  const n = now == null ? null : openDrawNo(game, now);
  const jp = n == null ? null : headlinePrize(game, n).amount;
  const digits = jp == null ? "₦——,———,———" : naira(jp);
  const at = n == null ? null : drawTime(game, n);

  return (
    <section className="bg-tbt-gradient relative isolate overflow-hidden py-14 text-white sm:py-20">
      <DotClover className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-green-core/35" cols={48} rows={22} />
      <div className="container-tbt text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-wash">Turn 5 Jackpot · estimated</p>
        <p className="sr-only">{jp == null ? "Loading jackpot" : naira(jp)}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2" aria-hidden>
          {digits.split("").map((c, i) =>
            /[\d—]/.test(c) ? (
              <span key={i} className="grid h-16 w-11 place-items-center rounded-xl bg-white font-display text-4xl font-bold text-willow shadow-card sm:h-24 sm:w-16 sm:text-6xl">
                {c}
              </span>
            ) : (
              <span key={i} className="px-0.5 font-display text-4xl font-bold sm:text-6xl">
                {c}
              </span>
            ),
          )}
        </div>
        <p className="mt-6 text-lg text-white/90">
          Next draw {at == null ? "…" : `${fmtWeekday(at)} at ${fmtTime(at)} WAT`}. Pick 5 numbers and a Turn Ball.
        </p>
        <div className="mt-6 flex justify-center">
          <ButtonLink href="/lottery/turn-5" variant="accent" size="lg">
            Play for the jackpot
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

const steps = [
  { Icon: Ticket, title: "Pick your numbers", body: "Choose a game, pick your numbers or use Quick Pick, and set your stake." },
  { Icon: ReceiptIcon, title: "Get your receipt", body: "Every ticket gets a ticket number and a draw ID, saved in My Tickets." },
  { Icon: CheckCircle, title: "Check the draw", body: "Results post the moment the draw closes. Wins go straight to your wallet." },
];

export function HowItWorks() {
  return (
    <section className="container-tbt py-14 sm:py-20">
      <SectionHeading title="How it works" sub="Draw ID verified. Receipt issued. Payout traceable." action={{ href: "/how-to-play", label: "Game rules" }} />
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map(({ Icon, title, body }, i) => (
          <li key={title} className="relative rounded-2xl bg-white p-6 shadow-card">
            <span className="absolute right-5 top-4 font-display text-5xl font-bold text-ink-300" aria-hidden>
              {i + 1}
            </span>
            <span className="grid size-12 place-items-center rounded-xl bg-green-wash/50 text-willow">
              <Icon weight="fill" className="size-7" aria-hidden />
            </span>
            <h3 className="mt-4 text-xl">{title}</h3>
            <p className="mt-2 text-ink-700">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PromoCards() {
  const { user } = useDemo();
  const { openAuth } = useUi();
  return (
    <section className="container-tbt pb-14 sm:pb-20">
      <SectionHeading title="Offers" action={{ href: "/promotions", label: "All promotions" }} />
      <div className="grid gap-4 lg:grid-cols-3">
        <article className="relative isolate overflow-hidden rounded-2xl bg-green-deep p-6 text-white sm:p-8">
          <DotClover className="absolute -right-10 -top-6 -z-10 h-48 w-80 text-green-wash/25" cols={24} rows={14} />
          <Gift weight="fill" className="size-9 text-green-wash" aria-hidden />
          <h3 className="mt-4 text-2xl">100% first deposit bonus</h3>
          <p className="mt-2 text-white/90">Deposit ₦500 or more and we&apos;ll match it, up to ₦10,000.</p>
          <div className="mt-6">
            {user ? (
              <ButtonLink href="/account/wallet" variant="accent">
                Deposit now
              </ButtonLink>
            ) : (
              <Button variant="accent" onClick={() => openAuth("register")}>
                Register now
              </Button>
            )}
          </div>
        </article>
        <article className="relative isolate overflow-hidden rounded-2xl bg-willow p-6 text-white sm:p-8">
          <RingPattern id="promo-rings" className="absolute inset-0 -z-10 text-green-core" opacity={0.18} />
          <HandCoins weight="fill" className="size-9 text-green-wash" aria-hidden />
          <h3 className="mt-4 text-2xl">Refer a friend, get ₦1,000</h3>
          <p className="mt-2 text-white/90">Share your code. When your friend makes their first deposit, you get ₦1,000.</p>
          <div className="mt-6">
            <ButtonLink href={user ? "/account/refer" : "/promotions#refer"} variant="accent">
              Get your code
            </ButtonLink>
          </div>
        </article>
        <article className="relative isolate overflow-hidden rounded-2xl bg-white p-6 shadow-card sm:p-8">
          <SoccerBall weight="fill" className="size-9 text-willow" aria-hidden />
          <h3 className="mt-4 text-2xl">NPFL betting is coming</h3>
          <p className="mt-2 text-ink-700">Back your club in the Nigeria Premier Football League. Be first to know when it opens.</p>
          <div className="mt-6">
            <ButtonLink href="/npfl" variant="outline">
              Join the waitlist
            </ButtonLink>
          </div>
        </article>
      </div>
    </section>
  );
}

export function LatestResults() {
  const now = useNow(15_000);
  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="container-tbt">
        <SectionHeading title="Latest results" action={{ href: "/results", label: "All results" }} />
        <div className="grid gap-4 md:grid-cols-2">
          {GAMES.map((game) => {
            const n = now == null ? null : lastDrawNo(game, now);
            const r = n == null ? null : drawResult(game, n);
            const stats = n == null ? null : drawStats(game, n);
            return (
              <article key={game.slug} className="flex flex-col overflow-hidden rounded-2xl border border-ink-300/70 bg-paper sm:flex-row">
                <GameArt game={game} className="h-28 sm:h-auto sm:w-36 sm:shrink-0" compact />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-xl">{game.name}</h3>
                    <p className="font-mono text-xs text-ink-600">{n == null ? "" : drawId(game, n)}</p>
                  </div>
                  <p className="text-sm text-ink-600">{n == null ? "Loading…" : fmtDateTime(drawTime(game, n))}</p>
                  <div className="mt-3 min-h-11">{r && <BallRow numbers={r.numbers} bonus={r.bonus} bonusName={game.bonus?.name} size={game.drawn > 10 ? "xs" : "sm"} />}</div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-ink-300/60 pt-3 text-sm">
                    <div>
                      <dt className="text-ink-600">Winners</dt>
                      <dd className="font-mono font-semibold">{stats ? int(stats.winners) : "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-600">Total payout</dt>
                      <dd className="font-mono font-semibold">{stats ? naira(stats.payout) : "—"}</dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <ButtonLink href={`/results/${game.slug}`} variant="outline" size="sm">
                      View results
                    </ButtonLink>
                    <ButtonLink href={`/lottery/${game.slug}`} size="sm">
                      Play now
                    </ButtonLink>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
