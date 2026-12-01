"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CaretLeft, CaretRight, Pause, Play } from "@phosphor-icons/react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Receipt, ReceiptRow } from "@/components/ui/Receipt";
import { DotClover, OrbitRings } from "@/components/brand/Patterns";
import { useUi } from "@/components/providers/Providers";
import { useDemo } from "@/lib/demo/store";
import { useNow } from "@/lib/hooks";
import { drawId, getGame, headlinePrize, openDrawNo } from "@/lib/games";
import { naira } from "@/lib/format";

interface Slide {
  key: string;
  label: string;
  content: ReactNode;
}

export function HeroCarousel() {
  const { user } = useDemo();
  const { openAuth } = useUi();
  const now = useNow(30_000);
  const turn5 = getGame("turn-5")!;
  const n = now == null ? null : openDrawNo(turn5, now);
  const jackpot = n == null ? null : headlinePrize(turn5, n).amount;

  const slides: Slide[] = [
    {
      key: "level",
      label: "A level playing ground",
      content: (
        <HeroLayout
          eyebrow="Turn By Turn Lottery"
          title={<>A level playing ground.</>}
          body="Same odds for everybody. Every ticket gets a draw ID and a receipt, and every payout is traceable."
          actions={
            <>
              <ButtonLink href="/lottery/turn-5" variant="accent" size="lg">
                Play Turn 5 Jackpot
              </ButtonLink>
              <ButtonLink href="/how-to-play" variant="outline-light" size="lg">
                How it works
              </ButtonLink>
            </>
          }
          art={
            <div className="relative mx-auto w-[min(19rem,80vw)]">
              <Receipt drawLabel={n == null ? "TBT-0001-—" : drawId(turn5, n)} ticketId="0047-ZK" tilt>
                <ReceiptRow label="GAME" value="TURN 5" />
                <ReceiptRow label="JACKPOT" value={jackpot == null ? "—" : naira(jackpot)} />
              </Receipt>
            </div>
          }
        />
      ),
    },
    {
      key: "welcome",
      label: "Welcome bonus",
      content: (
        <HeroLayout
          eyebrow="Welcome offer"
          title={<>Double your first deposit.</>}
          body="Get a 100% bonus up to ₦10,000 when you deposit ₦500 or more. Play it through 3 times and it's yours to keep."
          actions={
            user ? (
              <ButtonLink href="/account/wallet" variant="accent" size="lg">
                Make a deposit
              </ButtonLink>
            ) : (
              <Button variant="accent" size="lg" onClick={() => openAuth("register")}>
                Register now
              </Button>
            )
          }
          note="18+. New players only. Terms apply."
          art={
            <div className="grid place-items-center">
              <div className="relative grid size-64 place-items-center rounded-full bg-green-deep ring-[14px] ring-green-core/40 sm:size-72">
                <div className="text-center">
                  <p className="font-display text-7xl font-bold leading-none text-white sm:text-8xl">100%</p>
                  <p className="mt-2 font-semibold text-green-wash">up to ₦10,000</p>
                </div>
              </div>
            </div>
          }
        />
      ),
    },
    {
      key: "npfl",
      label: "NPFL betting coming soon",
      content: (
        <HeroLayout
          eyebrow="Coming soon"
          title={<>Back your club in the NPFL.</>}
          body="Nigeria Premier Football League betting is coming to Turn By Turn. Join the waitlist and we'll tell you the moment it opens."
          actions={
            <ButtonLink href="/npfl" variant="accent" size="lg">
              Join the waitlist
            </ButtonLink>
          }
          art={
            <div className="mx-auto w-[min(22rem,85vw)] rounded-2xl bg-white p-5 text-ink-900 shadow-lift">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">NPFL · Preview</p>
              <div className="mt-3 flex items-center justify-between gap-3 font-display text-lg font-bold">
                <span>Home club</span>
                <span className="text-sm font-semibold text-ink-600">vs</span>
                <span>Away club</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {["Home", "Draw", "Away"].map((k) => (
                  <div key={k} className="rounded-xl border-2 border-ink-300 py-2">
                    <p className="text-xs text-ink-600">{k}</p>
                    <p className="font-mono font-semibold">—</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-ink-600">Sample layout. Fixtures and odds appear at launch.</p>
            </div>
          }
        />
      ),
    },
  ];

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || hovering) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => window.clearTimeout(id);
  }, [index, playing, hovering, slides.length]);

  const go = (d: number) => setIndex((i) => (i + d + slides.length) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="bg-tbt-gradient relative isolate overflow-hidden text-white"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={() => setHovering(false)}
    >
      <OrbitRings className="pointer-events-none absolute -right-40 -top-24 -z-10 w-[56rem] text-green-core/25" />
      <DotClover className="pointer-events-none absolute -bottom-10 -left-16 -z-10 h-64 w-[30rem] text-green-core/30" />
      <div className="container-tbt">
        {slides.map((s, i) => (
          <div
            key={s.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}: ${s.label}`}
            hidden={i !== index}
            className={i === index ? "animate-fade-in" : ""}
          >
            {s.content}
          </div>
        ))}
        <div className="flex items-center gap-3 pb-6">
          <button type="button" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full border-2 border-white/40 hover:border-white" aria-label="Previous slide">
            <CaretLeft weight="bold" className="size-4" aria-hidden />
          </button>
          <div className="flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show slide ${i + 1}: ${s.label}`}
                aria-current={i === index ? "true" : undefined}
                className="grid h-11 place-items-center px-1"
              >
                <span className={`block h-2 rounded-full transition-all ${i === index ? "w-8 bg-green-wash" : "w-2 bg-white/50"}`} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full border-2 border-white/40 hover:border-white" aria-label="Next slide">
            <CaretRight weight="bold" className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => setPlaying((p) => !p)} className="ml-1 grid size-11 place-items-center rounded-full hover:bg-white/10" aria-label={playing ? "Pause slides" : "Play slides"}>
            {playing ? <Pause weight="fill" className="size-4" aria-hidden /> : <Play weight="fill" className="size-4" aria-hidden />}
          </button>
        </div>
      </div>
    </section>
  );
}

function HeroLayout({ eyebrow, title, body, actions, art, note }: { eyebrow: string; title: ReactNode; body: string; actions: ReactNode; art: ReactNode; note?: string }) {
  return (
    <div className="grid min-h-[30rem] items-center gap-10 py-10 md:grid-cols-[1.15fr_1fr] md:py-14">
      <div>
        <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-green-wash">{eyebrow}</p>
        <h1 className="mt-4 max-w-xl text-4xl sm:text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-4 max-w-lg text-lg text-white/90">{body}</p>
        <div className="mt-7 flex flex-wrap gap-3">{actions}</div>
        {note && <p className="mt-4 text-sm text-white/80">{note}</p>}
      </div>
      <div className="pb-2">{art}</div>
    </div>
  );
}
