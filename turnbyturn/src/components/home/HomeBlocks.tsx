"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { CheckCircle, HandCoins, Lightning, MagnifyingGlass, Receipt, SoccerBall, Ticket } from "@phosphor-icons/react";
import { useNow } from "@/lib/hooks";
import { useDemo } from "@/lib/demo/store";
import { useUi } from "@/components/providers/Providers";
import { drawId, drawResult, drawStats, drawTime, gameThumb, gameVars, getGame, headlinePrize, lastDrawNo, openDrawNo, salesCloseAt, type Game } from "@/lib/games";
import { fmtDate, fmtTime, int, naira, pad } from "@/lib/format";
import { CountdownBoxes, GameCountdown } from "@/components/ui/Countdown";
import { Symbol } from "@/components/brand/Logo";
import { DotClover, RingPattern } from "@/components/brand/Patterns";
import { GameLogo } from "@/components/lottery/GameLogo";

/** Pill button with a stepped bottom edge (Infiniti-style). */
export function PillLink({ href, children, tone = "sun", className = "" }: { href: string; children: ReactNode; tone?: "sun" | "outline"; className?: string }) {
  const styles =
    tone === "sun"
      ? "bg-sun text-night shadow-[0_3px_0_#c98a00] hover:bg-white"
      : "border-2 border-night bg-white text-night shadow-[0_2px_0_#1f1b18] hover:bg-sun/40";
  return (
    <Link href={href} className={`inline-flex min-h-9 items-center justify-center whitespace-nowrap rounded-full px-5 text-sm font-bold transition-colors ${styles} ${className}`}>
      {children}
    </Link>
  );
}

export function SectionTitle({ title, href, id }: { title: string; href?: string; id?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 id={id} className="flex min-w-0 items-center gap-2.5 font-display text-xl font-bold sm:gap-3 sm:text-[1.7rem]">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white shadow-card sm:size-11">
          <Symbol version="primary" size={28} />
        </span>
        <span className="truncate">{title}</span>
      </h2>
      {href && (
        <PillLink href={href} className="shrink-0 px-4">
          View All
        </PillLink>
      )}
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
  const thumb = gameThumb(game);
  const prizeLabel = prize?.label === "Estimated jackpot" ? "Estimated jackpot" : "Top prize (max stake)";

  if (thumb) {
    // The artwork is the card: full-width picture on top, draw details underneath.
    return (
      <article className="flex flex-col overflow-hidden rounded-xl text-white shadow-card" style={gameVars(game) as CSSProperties}>
        <h3 className="sr-only">{game.name}</h3>
        <Link href={`/lottery/${game.slug}`} tabIndex={-1} aria-hidden className="group relative block aspect-[4/3] overflow-hidden bg-night">
          <Image src={thumb} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        </Link>
        <div className="bg-game relative isolate flex flex-1 flex-col p-4 sm:p-5">
          <DotClover className="absolute -right-10 -top-6 -z-10 h-[140%] w-[75%] text-white/15" cols={26} rows={14} />
          <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
            <p className="text-sm leading-snug text-white/90">
              Next draw
              <br />
              <strong className="font-semibold text-white">{at == null ? " " : `${fmtDate(at)} · ${fmtTime(at)}`}</strong>
            </p>
            <CountdownBoxes target={n == null ? null : salesCloseAt(game, n)} size="sm" />
          </div>
          <p className="mt-3 text-sm font-semibold text-sun">{prizeLabel}</p>
          <p className="font-display text-2xl font-bold leading-tight sm:text-3xl">{prize ? naira(prize.amount) : "—"}</p>
          <div className="mt-auto flex items-center justify-between gap-3 pt-3">
            <PillLink href={`/lottery/${game.slug}`}>Play Now</PillLink>
            <Link href={`/results/${game.slug}`} className="text-sm font-semibold text-white underline underline-offset-2 hover:text-sun">
              Draw history
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-game relative isolate flex min-h-[13rem] flex-col overflow-hidden rounded-xl p-4 text-white shadow-card sm:p-5" style={gameVars(game) as CSSProperties}>
      <DotClover className="absolute -right-10 -top-6 -z-10 h-[130%] w-[75%] text-white/15" cols={26} rows={20} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-xl font-semibold">{game.name}</h3>
          <p className="text-sm text-white/90">
            {at == null ? " " : (
              <>
                Next draw {fmtDate(at)} <strong className="font-semibold">{fmtTime(at)}</strong>
              </>
            )}
          </p>
        </div>
        <div className="w-28 shrink-0 rounded-2xl bg-black/20 px-1 py-1.5 ring-2 ring-white/10 sm:w-36" aria-hidden>
          <GameLogo game={game} tone="dark" className="h-auto w-full" />
        </div>
      </div>
      <div className="mt-2">
        <CountdownBoxes target={n == null ? null : salesCloseAt(game, n)} size="sm" />
      </div>
      <p className="mt-3 text-sm font-semibold text-sun">{prizeLabel}</p>
      <p className="font-display text-2xl font-bold leading-tight sm:text-3xl">{prize ? naira(prize.amount) : "—"}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
        <PillLink href={`/lottery/${game.slug}`}>Play Now</PillLink>
        <Link href={`/results/${game.slug}`} className="text-sm font-semibold text-white underline underline-offset-2 hover:text-sun">
          Draw history
        </Link>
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
    <Link href={`/lottery/${game.slug}`} className="relative isolate flex min-h-[22rem] flex-col overflow-hidden rounded-xl bg-night p-5 text-white shadow-card lg:sticky lg:top-24">
      <div className="bg-game absolute inset-x-0 top-0 -z-10 h-1/2 opacity-80" style={gameVars(game) as CSSProperties} aria-hidden />
      <RingPattern id="live-rings" className="absolute inset-0 -z-10 text-white" opacity={0.07} />
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-void px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
          <span className="size-2 animate-pulse rounded-full bg-white" /> Live
        </span>
        <span className="font-mono text-xs text-white/85">{last == null ? "" : drawId(game, last)}</span>
      </div>
      <GameLogo game={game} tone="dark" className="mx-auto mt-3 h-auto w-52" />
      <p className="mt-1 text-center text-xs text-white/80">{last == null ? " " : `Drawn at ${fmtTime(drawTime(game, last))} WAT`}</p>
      <div key={last ?? "x"} className="mt-3 grid grid-cols-5 gap-1.5" aria-label={`Latest ${game.name} numbers`}>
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
          <p className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-sun">
            <Lightning weight="fill" className="size-3.5" aria-hidden /> Next draw in
          </p>
          <GameCountdown game={game} size="sm" />
        </div>
        <span className="inline-flex min-h-9 items-center rounded-full bg-sun px-4 text-sm font-bold text-night shadow-[0_3px_0_#c98a00]">Play</span>
      </div>
    </Link>
  );
}

export function NpflBanner() {
  return (
    <Link
      href="/npfl"
      className="group relative isolate block overflow-hidden rounded-3xl px-6 py-10 text-center text-white shadow-lift sm:py-14"
      style={{ background: "radial-gradient(60% 120% at 50% 120%, #16a34a77, transparent 70%), linear-gradient(135deg, #c2410c 0%, #1f1b18 55%, #9f1239 100%)" }}
    >
      {/* Pitch markings */}
      <svg className="absolute inset-0 -z-10 h-full w-full text-white/10" viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="3">
          <line x1="400" y1="0" x2="400" y2="300" />
          <circle cx="400" cy="150" r="70" />
          <rect x="-2" y="70" width="110" height="160" />
          <rect x="692" y="70" width="110" height="160" />
        </g>
      </svg>
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-sun sm:text-sm">Nigeria Premier Football League</p>
      <p className="mt-2 font-display text-4xl font-bold uppercase leading-none tracking-tight sm:text-7xl">NPFL Betting</p>
      <SoccerBall weight="fill" className="mx-auto -mb-2 mt-4 size-16 text-white drop-shadow-[0_10px_16px_rgba(0,0,0,0.4)] transition-transform duration-500 group-hover:rotate-45 sm:size-24" aria-hidden />
      <span className="mt-4 inline-flex min-h-10 items-center rounded-full bg-sun px-6 text-sm font-bold uppercase tracking-wide text-night shadow-[0_3px_0_#c98a00]">Coming soon · Join waitlist</span>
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
        <article className="relative isolate overflow-hidden rounded-2xl text-white shadow-card" style={{ background: "linear-gradient(135deg, #be185d 0%, #c2410c 100%)" }}>
          <DotClover className="absolute -right-8 top-0 -z-10 h-full w-2/3 text-white/15" cols={24} rows={16} />
          <div className="grid sm:min-h-56 sm:grid-cols-[38%_1fr] sm:items-end">
            <div className="relative h-52 sm:h-full sm:min-h-56">
              <Image src="/brand/img/aboard-man.webp" alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 38vw, 100vw" className="object-cover object-top" />
            </div>
            <div className="self-center p-5 sm:p-7">
              <p className="font-display text-2xl font-bold uppercase leading-tight sm:text-3xl">100% Bonus</p>
              <p className="font-display text-lg font-bold uppercase text-sun">On first time deposit</p>
              <p className="mt-2 text-white/95">Your first deposit is matched up to ₦10,000. Clear terms, no small print.</p>
              <div className="mt-4">
                {user ? (
                  <PillLink href="/account/wallet">Deposit Now</PillLink>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuth("register")}
                    className="inline-flex min-h-9 items-center rounded-full bg-sun px-5 text-sm font-bold text-night shadow-[0_3px_0_#c98a00] hover:bg-white"
                  >
                    Register Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </article>
        <article className="relative isolate overflow-hidden rounded-2xl text-white shadow-card" style={{ background: "linear-gradient(135deg, #b45309 0%, #1f1b18 100%)" }}>
          <RingPattern id="anywhere-rings" className="absolute inset-0 -z-10 text-white" opacity={0.08} />
          <div className="grid sm:min-h-56 sm:grid-cols-[1fr_42%] sm:items-center">
            <div className="p-5 sm:p-7">
              <p className="font-display text-2xl font-bold uppercase leading-tight sm:text-3xl">Explore our platforms</p>
              <p className="mt-2 text-white/90">TBT kiosks, mobile and web. Same games, same odds, same receipts.</p>
              <div className="mt-4">
                <PillLink href="/how-to-play">How to play</PillLink>
              </div>
            </div>
            <div className="relative order-first h-48 sm:order-none sm:h-full sm:min-h-56">
              <Image src="/brand/img/kiosk.webp" alt="A Turn By Turn retail kiosk" fill sizes="(min-width: 1024px) 22vw, (min-width: 640px) 42vw, 100vw" className="object-contain object-center p-3" />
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
  const thumb = gameThumb(game);
  const drawLine = n == null ? " " : `${drawId(game, n)} · ${fmtDate(drawTime(game, n))} ${fmtTime(drawTime(game, n))}`;
  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white shadow-card">
      {thumb ? (
        <>
          <div className="relative aspect-[4/3] overflow-hidden bg-night">
            <Image src={thumb} alt="" fill sizes="(min-width: 1024px) 390px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="bg-game px-4 py-2.5 text-center text-white" style={gameVars(game) as CSSProperties}>
            <h3 className="sr-only">{game.name}</h3>
            <p className="font-mono text-sm">{drawLine}</p>
          </div>
        </>
      ) : (
        <div className="bg-game relative isolate px-4 pb-4 pt-5 text-center text-white" style={gameVars(game) as CSSProperties}>
          <DotClover className="absolute inset-0 -z-10 h-full w-full text-white/15" cols={30} rows={14} />
          <GameLogo game={game} tone="dark" className="mx-auto h-auto w-44" />
          <h3 className="mt-2 text-lg font-semibold">{game.name}</h3>
          <p className="font-mono text-sm text-white/90">{drawLine}</p>
        </div>
      )}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex min-h-[4.5rem] flex-wrap content-center justify-center gap-1.5">
          {r?.numbers.map((x) => (
            <span key={x} className="grid size-9 place-items-center rounded-full bg-white font-mono text-sm font-semibold text-ink-900 ring-[3px] ring-inset" style={{ ["--tw-ring-color" as string]: "var(--game)", ...gameVars(game) } as CSSProperties}>
              {pad(x)}
            </span>
          ))}
          {r?.bonus != null && (
            <>
              <span className="self-center font-semibold text-ink-600">+</span>
              <span className="grid size-9 place-items-center rounded-full bg-sun font-mono text-sm font-bold text-night">{pad(r.bonus)}</span>
            </>
          )}
        </div>
        <dl className="mt-3 grid grid-cols-2 divide-x divide-ink-300 text-center">
          <div>
            <dt className="text-sm text-ink-700">Total Payout</dt>
            <dd className="font-mono font-semibold">{stats ? naira(stats.payout) : "—"}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-700">Total Winners</dt>
            <dd className="font-mono font-semibold">{stats ? int(stats.winners) : "—"}</dd>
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

const PROOF_STEPS = [
  { n: 1, Icon: Ticket, title: "Play", body: "Pick a game and stake.", color: "#ffc83d", text: "#1f1b18" },
  { n: 2, Icon: Receipt, title: "Receive", body: "Receipt ID, timestamp and odds.", color: "#047857", text: "#ffffff" },
  { n: 3, Icon: MagnifyingGlass, title: "Verify", body: "Public results archive.", color: "#c2410c", text: "#ffffff" },
  { n: 4, Icon: HandCoins, title: "Withdraw", body: "Payout status with timestamps.", color: "#be185d", text: "#ffffff" },
  { n: 5, Icon: CheckCircle, title: "See impact", body: "Monthly “where it went”.", color: "#b45309", text: "#ffffff" },
];

/** "Proof, not promises": the positioning's five-step product story. */
export function ProofBlock() {
  return (
    <section aria-labelledby="proof-heading" className="container-tbt pb-14">
      <div className="bg-tbt-gradient relative isolate overflow-hidden rounded-3xl text-white shadow-card">
        <DotClover className="absolute -right-16 -top-10 -z-10 h-80 w-[36rem] text-white/10" cols={40} rows={22} />
        <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_16rem]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-sun">Proof, not promises</p>
            <h2 id="proof-heading" className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              In life, ground no level. Here, everyone stands equal.
            </h2>
            <p className="mt-3 max-w-2xl text-white/90">
              Every ticket gets a receipt ID and a timestamp. Every draw has a draw ID in a public archive. Every payout shows its status. No stories without receipts.
            </p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-5">
              {PROOF_STEPS.map(({ n, Icon, title, body, color, text }) => (
                <li key={title} className="rounded-2xl bg-white p-3 text-ink-900">
                  <span className="flex items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-lg font-display text-sm font-bold" style={{ background: color, color: text }}>
                      {n}
                    </span>
                    <span className="font-semibold">{title}</span>
                    <Icon weight="fill" className="ml-auto size-5 text-ink-400" aria-hidden />
                  </span>
                  <span className="mt-1.5 block text-sm text-ink-700">{body}</span>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-2">
              <PillLink href="/verify">Verify a ticket</PillLink>
              <PillLink href="/results" tone="outline" className="border-white">
                Results archive
              </PillLink>
              <PillLink href="/impact" tone="outline" className="border-white">
                Where it went
              </PillLink>
            </div>
          </div>
          <div className="relative mx-auto aspect-[4/3] w-full max-w-[16rem] -rotate-3 overflow-hidden rounded-2xl shadow-lift">
            <Image src="/brand/img/receipt-light.webp" alt="A Turn By Turn receipt reading Draw ID verified, receipt issued, payout traceable" fill sizes="16rem" className="object-cover" />
          </div>
        </div>
        <div className="pop-stripe h-1.5" aria-hidden />
      </div>
    </section>
  );
}
