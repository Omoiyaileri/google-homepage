"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Lightning, SoccerBall } from "@phosphor-icons/react";
import { Ball } from "@/components/ui/Ball";

interface Slide {
  key: string;
  label: string;
  href: string;
  /** A CSS background (image url or gradient). */
  bg: string;
  /** Darken the left side for legibility over photos. */
  scrim?: boolean;
  content: ReactNode;
}

const cta = "mt-4 inline-flex min-h-10 items-center rounded-full bg-sun px-5 text-sm font-bold uppercase tracking-wide text-night shadow-[0_3px_0_#c98a00]";

const slides: Slide[] = [
  {
    key: "level",
    label: "A level playing ground",
    href: "/lottery/turn-5",
    bg: "url(/brand/img/bg-waves.webp) center / cover",
    scrim: true,
    content: (
      <>
        <div className="relative z-10 max-w-md">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-sun">We Rise.</p>
          <p className="mt-1 font-display text-3xl font-bold leading-[1.05] sm:text-5xl">A Level Playing Ground</p>
          <p className="mt-2 text-base text-white/90 sm:text-xl">Same odds for everybody. A receipt for every ticket.</p>
          <span className={cta}>Play now</span>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] [mask-image:linear-gradient(to_right,transparent,black_30%,black_85%,transparent)] sm:block">
          <Image src="/brand/img/receipt-dark.webp" alt="" fill sizes="(min-width: 640px) 48vw, 0px" className="object-cover object-center" priority />
        </div>
      </>
    ),
  },
  {
    key: "bonus",
    label: "Welcome bonus",
    href: "/promotions#welcome",
    bg: "radial-gradient(50% 90% at 85% 100%, #ffc83d66, transparent 70%), linear-gradient(120deg, #b45309 0%, #dc2626 100%)",
    content: (
      <>
        <div className="relative z-10 max-w-lg">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-sun">Your turn starts here</p>
          <p className="mt-1 font-display text-3xl font-bold leading-[1.05] sm:text-5xl">100% Welcome Bonus</p>
          <p className="mt-2 text-base text-white/95 sm:text-xl">Up to ₦10,000 on your first deposit. Clear terms.</p>
          <span className={cta}>See the offer</span>
        </div>
        <div className="pointer-events-none absolute bottom-0 right-[4%] hidden h-[112%] w-[30%] sm:block">
          <Image src="/brand/img/aboard-man.webp" alt="" fill sizes="(min-width: 640px) 30vw, 0px" className="rounded-t-[2rem] object-cover object-top [mask-image:linear-gradient(to_bottom,black_70%,transparent)]" />
        </div>
      </>
    ),
  },
  {
    key: "quick",
    label: "Quick Turn every 5 minutes",
    href: "/lottery/quick-turn",
    bg: "radial-gradient(45% 90% at 80% 50%, #ffc83d55, transparent 70%), linear-gradient(120deg, #9f1239 0%, #c2410c 100%)",
    content: (
      <>
        <div className="relative z-10 max-w-md">
          <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-sun">
            <Lightning weight="fill" className="size-4" aria-hidden /> Every 5 minutes
          </p>
          <p className="mt-1 font-display text-3xl font-bold leading-[1.05] sm:text-5xl">Quick Turn</p>
          <p className="mt-2 text-base text-white/95 sm:text-xl">See your ticket. See the result. Small joy still be joy.</p>
          <span className={cta}>Play now</span>
        </div>
        <div className="pointer-events-none absolute right-[6%] top-1/2 hidden -translate-y-1/2 grid-cols-4 gap-2 sm:grid" aria-hidden>
          {[7, 14, 22, 31, 38, 45, 59, 72].map((n, i) => (
            <Ball key={n} n={n} size="lg" tone={i % 3 === 0 ? "bonus" : "drawn"} className="shadow-lift" />
          ))}
        </div>
      </>
    ),
  },
  {
    key: "npfl",
    label: "NPFL betting coming soon",
    href: "/npfl",
    bg: "radial-gradient(60% 120% at 80% 120%, #16a34a66, transparent 70%), linear-gradient(120deg, #1f1b18 0%, #7c2d12 100%)",
    content: (
      <>
        <div className="relative z-10 max-w-md">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-sun">Coming soon</p>
          <p className="mt-1 font-display text-3xl font-bold leading-[1.05] sm:text-5xl">NPFL Betting</p>
          <p className="mt-2 text-base text-white/95 sm:text-xl">Back your club. Same odds for everybody.</p>
          <span className={cta}>Join the waitlist</span>
        </div>
        <SoccerBall weight="fill" className="pointer-events-none absolute right-[10%] top-1/2 hidden size-56 -translate-y-1/2 -rotate-12 text-white drop-shadow-[0_12px_20px_rgba(0,0,0,0.35)] sm:block" aria-hidden />
      </>
    ),
  },
];

/** Full-width banner strip, like the Infiniti home banner. */
export function BannerCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => window.clearTimeout(id);
  }, [index, paused]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative bg-night"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <Link
          key={s.key}
          href={s.href}
          hidden={i !== index}
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}: ${s.label}`}
          className="relative block h-[15.5rem] overflow-hidden text-white sm:h-[18rem] lg:h-[19.5rem]"
          style={{ background: s.bg }}
        >
          {s.scrim && <div className="absolute inset-0 bg-gradient-to-r from-night/85 via-night/40 to-transparent" aria-hidden />}
          <div className="container-tbt relative flex h-full items-center animate-fade-in pb-6">{s.content}</div>
        </Link>
      ))}
      <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1">
        {slides.map((s, i) => (
          <button key={s.key} type="button" onClick={() => setIndex(i)} aria-label={`Show slide ${i + 1}: ${s.label}`} aria-current={i === index ? "true" : undefined} className="grid h-8 place-items-center px-1">
            <span className={`block h-2 rounded-full transition-all ${i === index ? "w-7 bg-sun" : "w-2 bg-white/60"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
