"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Lightning, SoccerBall } from "@phosphor-icons/react";
import { useNow } from "@/lib/hooks";
import { useDemo } from "@/lib/demo/store";
import { useUi } from "@/components/providers/Providers";
import { drawId, drawResult, drawStats, drawTime, getGame, headlinePrize, lastDrawNo, openDrawNo, salesCloseAt, type Game } from "@/lib/games";
import { fmtDate, fmtTime, int, naira, pad } from "@/lib/format";
import { CountdownBoxes, GameCountdown } from "@/components/ui/Countdown";
import { Symbol } from "@/components/brand/Logo";
import { DotClover, RingPattern } from "@/components/brand/Patterns";
import { GameLogo } from "@/components/lottery/GameLogo";
import { themeBg } from "@/components/lottery/GameArt";

/** Pill button with a stepped bottom edge, Infiniti-style but in TBT colours. */
export function PillLink({ href, children, tone = "wash", className = "" }: { href: string; children: ReactNode; tone?: "wash" | "outline"; className?: string }) {
  const styles =
    tone === "wash"
      ? "bg-green-wash text-willow shadow-[0_3px_0_#005c3d] hover:bg-white"
      : "border-2 border-green-deep bg-white text-green-deep shadow-[0_2px_0_#005c3d] hover:bg-green-wash/40";
  return (
    <Link href={href} className={`inline-flex min-h-9 items-center justify-center rounded-full px-5 text-sm font-bold transition-colors ${styles} ${className}`}>
      {children}
    </Link>
  );
}

export function SectionTitle({ title, href, id }: { title: string; href?: string; id?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 id={id} className="flex items-center gap-3 font-display text-2xl font-bold sm:text-[1.7rem]">
        <span className="grid size-11 place-items-center rounded-full bg-white shadow-card">
          <Symbol version="primary" size={34} />
        </span>
        {title}
      </h2>
      {href && <PillLink href={href}>View All</PillLink>}
    </div>
  );
}

/** Large colour card for a featured draw game (Infiniti's Super Keno / Lucky Number cards). */
export function FeaturedDrawCard({ slug }: { slug: string }) {
  const game = getGame(slug)!;
  const now = useNow();
  const n = now == null ? null : openDrawNo(game, now);
  const at = n == null ? null : drawTime(game, n);
  const prize = n == null ? null : headlinePrize(game, n);
  return (
    <article className={`relative isolate flex min-h-[13rem] overflow-hidden rounded-xl p-4 shadow-card sm:p-5 ${game.theme === "core" ? "bg-green-deep text-white" : themeBg[game.theme]}`}>
      <DotClover className="absolute -right-10 -top-6 -z-10 h-[130%] w-[75%] text-green-wash/25" cols={26} rows={20} />
      <div className="relative z-10 flex flex-1 flex-col">
        <h3 className="text-xl font-semibold">{game.name}</h3>
        <p className="text-sm text-white/90">
          {at == null ? " " : (
            <>
              {fmtDate(at)} <em className="font-semibold not-italic">{fmtTime(at)}</em>
            </>
          )}
        </p>
        <div className="mt-2">
          <CountdownBoxes target={n == null ? null : salesCloseAt(game, n)} size="sm" />
        </div>
        <p className="mt-3 text-sm font-semibold text-green-wash">*{prize?.label === "Estimated jackpot" ? "Estimated" : "Win up to"}</p>
        <p className="font-display text-2xl font-bold leading-tight sm:text-3xl">{prize ? naira(prize.amount) : "—"}</p>
        <div className="mt-auto pt-3">
          <PillLink href={`/lottery/${game.slug}`}>Play Now</PillLink>
        </div>
      </div>
      <div className="pointer-events-none -mr-2 flex w-[47%] shrink-0 items-center justify-center pl-1" aria-hidden>
        <div className="w-full rounded-2xl bg-willow/40 px-1 py-2 ring-4 ring-white/10">
          <GameLogo game={game} tone="dark" className="h-auto w-full" />
        </div>
      </div>
    </article>
  );
}

/** Tall live panel for the fast draw (where Infiniti shows its Keno video). */
export function LiveDrawPanel({ slug = "quick-turn" }: { slug?: string }) {
  const game = getGame(slug)!;
  const now = useNow();
  const last = now == null ? null : lastDrawNo(game, now);
  const result = last == null ? null : drawResult(game, last);
  return (
    <Link href={`/lottery/${game.slug}`} className="relative isolate flex h-full min-h-[22rem] flex-col overflow-hidden rounded-xl bg-ink-900 p-5 text-white shadow-card">
      <RingPattern id="live-rings" className="absolute inset-0 -z-10 text-green-core" opacity={0.16} />
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-void px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
          <span className="size-2 animate-pulse rounded-full bg-white" /> Live
        </span>
        <span className="font-mono text-xs text-white/80">{last == null ? "" : drawId(game, last)}</span>
      </div>
      <GameLogo game={game} tone="dark" className="mx-auto mt-3 h-auto w-56" />
      <div key={last ?? "x"} className="mt-3 grid grid-cols-5 gap-1.5" aria-label="Latest Quick Turn numbers">
        {result?.numbers.map((x, i) => (
          <span
            key={x}
            className="grid aspect-square place-items-center rounded-lg bg-white/10 font-mono text-[15px] font-semibold ring-1 ring-inset ring-white/25 animate-ball-in"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            {pad(x)}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <div>
          <p className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-green-wash">
            <Lightning weight="fill" className="size-3.5" aria-hidden /> Next draw in
          </p>
          <GameCountdown game={game} size="sm" />
        </div>
        <span className="inline-flex min-h-9 items-center rounded-full bg-green-wash px-4 text-sm font-bold text-willow shadow-[0_3px_0_#005c3d]">Play</span>
      </div>
    </Link>
  );
}

export function NpflBanner() {
  return (
    <Link
      href="/npfl"
      className="group relative isolate block overflow-hidden rounded-3xl bg-cover bg-center px-6 py-10 text-center text-white shadow-lift sm:py-14"
      style={{ backgroundImage: "url(/brand/img/bg-swirl.webp)" }}
    >
      <div className="absolute inset-0 -z-10 bg-willow/55" aria-hidden />
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-green-wash">Bet on your favourite club &amp; win big</p>
      <p className="mt-2 font-display text-5xl font-bold uppercase leading-none tracking-tight sm:text-7xl">NPFL Betting</p>
      <SoccerBall weight="fill" className="mx-auto -mb-2 mt-4 size-20 text-white drop-shadow-[0_10px_16px_rgba(0,0,0,0.4)] transition-transform duration-500 group-hover:rotate-45 sm:size-24" aria-hidden />
      <span className="mt-4 inline-flex min-h-10 items-center rounded-full bg-green-wash px-6 text-sm font-bold uppercase tracking-wide text-willow shadow-[0_3px_0_#005c3d]">Coming soon · Join the waitlist</span>
    </Link>
  );
}

export function PlayAnywhere() {
  const { user } = useDemo();
  const { openAuth } = useUi();
  return (
    <section aria-labelledby="anywhere" className="container-tbt py-12">
      <h2 id="anywhere" className="mb-6 text-center font-display text-2xl font-bold">
        Play Anytime, Anywhere!
      </h2>
      <div className="grid gap-5 lg:grid-cols-2">
        <article className="relative isolate overflow-hidden rounded-2xl bg-green-deep text-white shadow-card">
          <DotClover className="absolute -right-8 top-0 -z-10 h-full w-2/3 text-green-wash/25" cols={24} rows={16} />
          <div className="grid min-h-56 grid-cols-[38%_1fr] items-end">
            <div className="relative h-full min-h-56">
              <Image src="/brand/img/aboard-man.webp" alt="" fill sizes="(min-width: 1024px) 20vw, 38vw" className="object-cover object-top" />
            </div>
            <div className="self-center p-5 sm:p-7">
              <p className="font-display text-2xl font-bold uppercase leading-tight sm:text-3xl">100% Bonus</p>
              <p className="font-display text-lg font-bold uppercase text-green-wash">On first time deposit</p>
              <p className="mt-2 text-white/90">Double your first deposit, up to ₦10,000. Sign up today and give your play a bigger turn.</p>
              <div className="mt-4">
                {user ? (
                  <PillLink href="/account/wallet">Deposit Now</PillLink>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuth("register")}
                    className="inline-flex min-h-9 items-center rounded-full bg-green-wash px-5 text-sm font-bold text-willow shadow-[0_3px_0_#005c3d] hover:bg-white"
                  >
                    Register Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </article>
        <article className="relative isolate overflow-hidden rounded-2xl bg-willow text-white shadow-card">
          <RingPattern id="anywhere-rings" className="absolute inset-0 -z-10 text-green-core" opacity={0.18} />
          <div className="grid min-h-56 grid-cols-[1fr_42%] items-center">
            <div className="p-5 sm:p-7">
              <p className="font-display text-2xl font-bold uppercase leading-tight sm:text-3xl">Explore our platforms</p>
              <p className="mt-2 text-white/90">From TBT kiosks across the city to mobile and web. Play your turn wherever you are.</p>
              <div className="mt-4">
                <PillLink href="/how-to-play">How to play</PillLink>
              </div>
            </div>
            <div className="relative h-full min-h-56">
              <Image src="/brand/img/kiosk.webp" alt="A Turn By Turn retail kiosk" fill sizes="(min-width: 1024px) 22vw, 42vw" className="object-contain object-center p-3" />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export function ResultCard({ game }: { game: Game }) {
  const now = useNow(15_000);
  const n = now == null ? null : lastDrawNo(game, now);
  const r = n == null ? null : drawResult(game, n);
  const stats = n == null ? null : drawStats(game, n);
  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white shadow-card">
      <div className={`relative isolate px-4 pb-4 pt-5 text-center ${game.theme === "core" ? "bg-green-deep text-white" : themeBg[game.theme]}`}>
        <DotClover className="absolute inset-0 -z-10 h-full w-full text-green-wash/20" cols={30} rows={14} />
        <GameLogo game={game} tone="dark" className="mx-auto h-auto w-48" />
        <h3 className="mt-2 text-lg font-semibold">{game.name}</h3>
        <p className="text-sm text-white/90">{n == null ? " " : `#${n + 1} | ${fmtDate(drawTime(game, n))} ${fmtTime(drawTime(game, n))}`}</p>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex min-h-[4.5rem] flex-wrap content-center justify-center gap-1.5">
          {r?.numbers.map((x) => (
            <span key={x} className="grid size-9 place-items-center rounded-full bg-white font-mono text-sm font-semibold text-ink-900 ring-[3px] ring-inset ring-green-core">
              {pad(x)}
            </span>
          ))}
          {r?.bonus != null && (
            <>
              <span className="self-center font-semibold text-ink-600">+</span>
              <span className="grid size-9 place-items-center rounded-full bg-green-wash font-mono text-sm font-bold text-willow ring-[3px] ring-inset ring-green-core">{pad(r.bonus)}</span>
            </>
          )}
        </div>
        <dl className="mt-3 grid grid-cols-2 divide-x divide-ink-300 text-center">
          <div>
            <dt className="text-sm text-ink-700">Total Payout</dt>
            <dd className="font-semibold">{stats ? naira(stats.payout) : "—"}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-700">Total Winners</dt>
            <dd className="font-semibold">{stats ? int(stats.winners) : "—"}</dd>
          </div>
        </dl>
        <div className="mt-4 flex justify-center gap-2">
          <PillLink href={`/results/${game.slug}`} tone="outline">
            View Results
          </PillLink>
          <PillLink href={`/lottery/${game.slug}`} tone="outline">
            Play Now
          </PillLink>
        </div>
      </div>
    </article>
  );
}

export function TrustBlock() {
  return (
    <section className="container-tbt grid items-center gap-8 pb-14 md:grid-cols-[1fr_14rem]">
      <div>
        <h2 className="font-display text-2xl font-bold">A Level Playing Ground for Every Player</h2>
        <p className="mt-3 text-ink-700">
          Turn By Turn is built on taking turns: in order, one after another, everyone&apos;s turn coming round. Every ticket is recorded with a draw ID and a receipt,
          results are published for every draw, and every payout is traceable in your transaction history. Same odds for everybody, from our kiosks to your phone.
        </p>
      </div>
      <div className="relative mx-auto aspect-[4/3] w-full max-w-[14rem] -rotate-3 overflow-hidden rounded-2xl shadow-lift">
        <Image src="/brand/img/receipt-light.webp" alt="A Turn By Turn receipt reading Draw ID verified, receipt issued, payout traceable" fill sizes="14rem" className="object-cover" />
      </div>
    </section>
  );
}
