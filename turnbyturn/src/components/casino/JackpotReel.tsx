"use client";

import { Lightning, Receipt, ShieldCheck } from "@phosphor-icons/react";
import { useNow } from "@/lib/hooks";
import { progressiveJackpot } from "@/lib/casino";
import { naira } from "@/lib/format";
import { DotClover } from "@/components/brand/Patterns";
import { ButtonLink } from "@/components/ui/Button";

/** Infiniti-style progressive jackpot section. Flat colour, no gold or metallic effects. */
export function JackpotReel({ compact }: { compact?: boolean }) {
  const now = useNow(1000);
  const value = now == null ? null : progressiveJackpot(now);
  const text = value == null ? "₦––,–––,–––" : naira(value);

  return (
    <section className={`relative isolate overflow-hidden ${compact ? "py-8" : "py-12 sm:py-16"}`} aria-label="Progressive jackpot">
      <DotClover className="absolute inset-0 -z-10 h-full w-full text-violet/15" cols={60} rows={24} />
      <div className="container-tbt grid items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
        {!compact && (
          <div className="hidden text-center lg:block">
            <p className="font-display text-8xl font-bold leading-none text-violet/25">10</p>
            <p className="-mt-4 font-display text-xl font-bold text-night">JACKPOT GAMES</p>
          </div>
        )}
        <div className="mx-auto w-full max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-night px-4 py-1.5 font-display text-base font-bold uppercase tracking-wide text-white sm:text-2xl">
            <Lightning weight="fill" className="size-5 text-sun" aria-hidden /> Progressive jackpot
          </p>
          <div className="relative mt-4 rounded-[1.5rem] bg-night p-2 shadow-lift sm:rounded-[2rem] sm:p-4">
            <div
              className="flex items-center justify-center gap-0.5 rounded-[1.1rem] px-1.5 py-2.5 sm:gap-1.5 sm:rounded-[1.4rem] sm:px-4 sm:py-3"
              style={{ background: "linear-gradient(135deg, #6d28d9, #be185d 60%, #c2410c)" }}
              aria-live="off"
            >
              <span className="sr-only">{value == null ? "Loading" : naira(value)}</span>
              {text.split("").map((c, i) =>
                /[\d–]/.test(c) ? (
                  <span
                    key={i}
                    aria-hidden
                    className="grid h-10 w-6 place-items-center rounded-md bg-white font-display text-xl font-bold text-night shadow-[inset_0_-4px_0_rgba(26,20,51,0.12)] min-[400px]:w-7 min-[400px]:text-2xl sm:h-20 sm:w-14 sm:rounded-lg sm:text-6xl"
                  >
                    {c}
                  </span>
                ) : (
                  <span key={i} aria-hidden className="px-px font-display text-lg font-bold text-sun sm:px-0.5 sm:text-5xl">
                    {c}
                  </span>
                ),
              )}
            </div>
            <span className="absolute -right-3 top-1/2 hidden h-16 w-3 -translate-y-1/2 rounded-r-full bg-night sm:block" aria-hidden />
            <span className="absolute -right-5 top-[30%] hidden size-6 rounded-full bg-sun ring-4 ring-night sm:block" aria-hidden />
          </div>
          <p className="mt-4 text-sm text-ink-700">Simulated for the demo.</p>
          {compact && (
            <div className="mt-4">
              <ButtonLink href="/casino">Play jackpot games</ButtonLink>
            </div>
          )}
        </div>
        {!compact && (
          <ul className="hidden space-y-4 text-center lg:block">
            <li>
              <ShieldCheck weight="fill" className="mx-auto size-8 text-green-core" aria-hidden />
              <p className="font-display text-lg font-bold text-night">SAME ODDS FOR ALL</p>
            </li>
            <li>
              <p className="font-display text-4xl font-bold leading-none text-berry">25+</p>
              <p className="font-display text-lg font-bold text-night">GAMES</p>
            </li>
            <li>
              <Receipt weight="fill" className="mx-auto size-8 text-sunset" aria-hidden />
              <p className="font-display text-lg font-bold text-night">A RECEIPT EVERY ROUND</p>
            </li>
          </ul>
        )}
      </div>
    </section>
  );
}
