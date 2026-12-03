"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Slide {
  key: string;
  /** Short name for the slide picker. */
  label: string;
  href: string;
  /** The words on the banner artwork, read out by screen readers. */
  alt: string;
}

const slides: Slide[] = [
  {
    key: "level-playing-ground",
    label: "Level playing ground",
    href: "/lottery",
    alt: "Fair and transparent. Level playing ground. Skill-based competition where every move counts. Play now.",
  },
  {
    key: "instant-payouts",
    label: "Instant payouts",
    href: "/account/wallet",
    alt: "Fast and secure. Instant payouts. Withdraw your winnings quickly with zero hassle. Start winning.",
  },
  {
    key: "welcome-bonus",
    label: "100% welcome bonus",
    href: "/promotions#welcome",
    alt: "New player offer. 100% welcome bonus. Double your first deposit and start playing instantly. Claim bonus.",
  },
];

/** Desktop artwork is 2000×870; phones get a tighter 1030×820 crop of the text side. */
function bannerProps(s: Slide, first: boolean) {
  const common = { alt: s.alt, sizes: "100vw", loading: "eager" as const, fetchPriority: first ? ("high" as const) : ("auto" as const) };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: `/brand/banners/${s.key}.webp`, width: 2000, height: 870 });
  const {
    props: { srcSet: mobile, ...img },
  } = getImageProps({ ...common, src: `/brand/banners/${s.key}-mobile.webp`, width: 1030, height: 820 });
  return { desktop, mobile, img };
}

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
      className="relative overflow-hidden bg-night"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {slides.map((s, i) => {
        const { desktop, mobile, img } = bannerProps(s, i === 0);
        return (
          <div key={s.key} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} hidden={i !== index} className="relative">
            {/* On screens wider than the artwork, a blurred copy fills the sides. */}
            <div
              aria-hidden
              className="absolute inset-0 hidden scale-110 bg-cover bg-center blur-2xl min-[1440px]:block"
              style={{ backgroundImage: `url(/brand/banners/${s.key}.webp)` }}
            />
            <Link href={s.href} className="relative mx-auto block max-w-[1440px] animate-fade-in focus-visible:outline-offset-[-4px]">
              <picture>
                <source media="(min-width: 640px)" srcSet={desktop} />
                <source srcSet={mobile} />
                <img
                  {...img}
                  alt={s.alt}
                  className="block aspect-[1030/820] h-auto w-full sm:aspect-[2000/870] min-[1440px]:[mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
                />
              </picture>
            </Link>
          </div>
        );
      })}
      {/* Phones: dots sit bottom-right, clear of the banner's button. */}
      <div className="absolute inset-x-0 bottom-1 flex justify-end gap-1 pr-2 sm:bottom-2 sm:justify-center sm:pr-0">
        {slides.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show slide ${i + 1}: ${s.label}`}
            aria-current={i === index ? "true" : undefined}
            className="grid h-8 place-items-center px-1"
          >
            <span className={`block h-2 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.4)] transition-all ${i === index ? "w-7 bg-sun" : "w-2 bg-white/70"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
