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
  bg: string;
  content: ReactNode;
}

const slides: Slide[] = [
  {
    key: "level",
    label: "A level playing ground",
    href: "/lottery/turn-5",
    bg: "/brand/img/bg-waves.webp",
    content: (
      <>
        <div className="relative z-10 max-w-md">
          <p className="font-display text-3xl font-bold leading-[1.05] sm:text-5xl">A Level Playing Ground</p>
          <p className="mt-2 text-base text-white/90 sm:text-xl">Same odds for everybody.</p>
          <span className="mt-4 inline-flex min-h-10 items-center rounded-full bg-green-wash px-5 text-sm font-bold uppercase tracking-wide text-willow shadow-[0_3px_0_#005c3d]">Play now</span>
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
    bg: "/brand/img/bg-arcs.webp",
    content: (
      <>
        <div className="relative z-10 max-w-lg">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-wash">Your turn starts here</p>
          <p className="mt-1 font-display text-3xl font-bold leading-[1.05] sm:text-5xl">100% Welcome Bonus</p>
          <p className="mt-2 text-base text-white/90 sm:text-xl">Up to ₦10,000 on your first deposit.</p>
          <span className="mt-4 inline-flex min-h-10 items-center rounded-full bg-green-wash px-5 text-sm font-bold uppercase tracking-wide text-willow shadow-[0_3px_0_#005c3d]">Claim now</span>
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
    bg: "/brand/img/bg-rings.webp",
    content: (
      <>
        <div className="relative z-10 max-w-md">
          <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-green-wash">
            <Lightning weight="fill" className="size-4" aria-hidden /> Live draws
          </p>
          <p className="mt-1 font-display text-3xl font-bold leading-[1.05] sm:text-5xl">Quick Turn</p>
          <p className="mt-2 text-base text-white/90 sm:text-xl">A new draw every 5 minutes.</p>
          <span className="mt-4 inline-flex min-h-10 items-center rounded-full bg-green-wash px-5 text-sm font-bold uppercase tracking-wide text-willow shadow-[0_3px_0_#005c3d]">Play now</span>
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
    bg: "/brand/img/bg-swirl.webp",
    content: (
      <>
        <div className="relative z-10 max-w-md">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-wash">Coming soon</p>
          <p className="mt-1 font-display text-3xl font-bold leading-[1.05] sm:text-5xl">NPFL Betting</p>
          <p className="mt-2 text-base text-white/90 sm:text-xl">Back your club. Same odds for everybody.</p>
          <span className="mt-4 inline-flex min-h-10 items-center rounded-full bg-green-wash px-5 text-sm font-bold uppercase tracking-wide text-willow shadow-[0_3px_0_#005c3d]">Join the waitlist</span>
        </div>
        <SoccerBall weight="fill" className="pointer-events-none absolute right-[10%] top-1/2 hidden size-56 -translate-y-1/2 -rotate-12 text-white drop-shadow-[0_12px_20px_rgba(0,0,0,0.35)] sm:block" aria-hidden />
      </>
    ),
  },
];

/** Full-width banner strip, like the Infiniti home banner, using TBT guideline imagery. */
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
      className="relative bg-willow"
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
          className="relative block h-[13.5rem] overflow-hidden bg-cover bg-center text-white sm:h-[18rem] lg:h-[19.5rem]"
          style={{ backgroundImage: `url(${s.bg})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-willow/85 via-willow/40 to-transparent" aria-hidden />
          <div className="container-tbt relative flex h-full items-center animate-fade-in">{s.content}</div>
        </Link>
      ))}
      <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1">
        {slides.map((s, i) => (
          <button key={s.key} type="button" onClick={() => setIndex(i)} aria-label={`Show slide ${i + 1}: ${s.label}`} aria-current={i === index ? "true" : undefined} className="grid h-8 place-items-center px-1">
            <span className={`block h-2 rounded-full transition-all ${i === index ? "w-7 bg-green-wash" : "w-2 bg-white/60"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
