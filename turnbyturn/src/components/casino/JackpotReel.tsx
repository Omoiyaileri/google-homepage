"use client";

import { Crown, Lightning, Sparkle } from "@phosphor-icons/react";
import { useNow } from "@/lib/hooks";
import { progressiveJackpot } from "@/lib/casino";
import { naira } from "@/lib/format";
import { DotClover } from "@/components/brand/Patterns";
import { ButtonLink } from "@/components/ui/Button";

/** Infiniti-style progressive jackpot section, flat and in TBT colours (no gold, no metallics). */
export function JackpotReel({ compact }: { compact?: boolean }) {
  const now = useNow(1000);
  const value = now == null ? null : progressiveJackpot(now);
  const text = value == null ? "₦––,–––,–––" : naira(value);

  return (
    <section className={`relative isolate overflow-hidden ${compact ? "py-8" : "py-12 sm:py-16"}`} aria-label="Progressive jackpot">
      <DotClover className="absolute inset-0 -z-10 h-full w-full text-green-core/20" cols={60} rows={24} />
      <div className="container-tbt grid items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
        {!compact && (
          <div className="hidden text-center lg:block">
            <p className="font-display text-8xl font-bold leading-none text-ink-300">10</p>
            <p className="-mt-4 font-display text-xl font-bold text-willow">JACKPOT GAMES</p>
          </div>
        )}
        <div className="mx-auto w-full max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-willow px-4 py-1.5 font-display text-lg font-bold uppercase tracking-wide text-white sm:text-2xl">
            <Lightning weight="fill" className="size-5 text-green-wash" aria-hidden /> Progressive jackpot
          </p>
          <div className="relative mt-4 rounded-[2rem] bg-willow p-3 shadow-lift sm:p-4">
            <div className="flex items-center justify-center gap-1 rounded-[1.4rem] bg-green-deep px-2 py-3 sm:gap-1.5 sm:px-4" aria-live="off">
              <span className="sr-only">{value == null ? "Loading" : naira(value)}</span>
              {text.split("").map((c, i) =>
                /[\d–]/.test(c) ? (
                  <span
                    key={i}
                    aria-hidden
                    className="grid h-12 w-8 place-items-center rounded-lg bg-white font-display text-3xl font-bold text-willow shadow-[inset_0_-6px_0_rgba(0,51,34,0.12)] sm:h-20 sm:w-14 sm:text-6xl"
                  >
                    {c}
                  </span>
                ) : (
                  <span key={i} aria-hidden className="px-0.5 font-display text-2xl font-bold text-green-wash sm:text-5xl">
                    {c}
                  </span>
                ),
              )}
            </div>
            <span className="absolute -right-3 top-1/2 hidden h-16 w-3 -translate-y-1/2 rounded-r-full bg-willow sm:block" aria-hidden />
            <span className="absolute -right-5 top-[30%] hidden size-6 rounded-full bg-green-core ring-4 ring-willow sm:block" aria-hidden />
          </div>
          <p className="mt-4 text-sm text-ink-700">Simulated for the demo. Grows with every spin on jackpot games.</p>
          {compact && (
            <div className="mt-4">
              <ButtonLink href="/casino">Play jackpot games</ButtonLink>
            </div>
          )}
        </div>
        {!compact && (
          <ul className="hidden space-y-4 text-center lg:block">
            <li>
              <Crown weight="fill" className="mx-auto size-8 text-green-core" aria-hidden />
              <p className="font-display text-lg font-bold text-willow">MASSIVE WINS</p>
            </li>
            <li>
              <p className="font-display text-4xl font-bold leading-none text-willow">25+</p>
              <p className="font-display text-lg font-bold text-willow">EXCITING GAMES</p>
            </li>
            <li>
              <Sparkle weight="fill" className="mx-auto size-8 text-green-core" aria-hidden />
              <p className="font-display text-lg font-bold text-willow">FRESH THEMES</p>
            </li>
          </ul>
        )}
      </div>
    </section>
  );
}
