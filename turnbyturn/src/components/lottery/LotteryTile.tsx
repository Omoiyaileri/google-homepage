"use client";

import Image from "next/image";
import Link from "next/link";
import { useNow } from "@/lib/hooks";
import { gameThumb, gameVars, openDrawNo, salesCloseAt, type Game } from "@/lib/games";
import { pad, splitDuration } from "@/lib/format";
import { GameLogo } from "./GameLogo";

/** "05 Days", "02 Hours", "25 M : 21 S" — the Infiniti lobby's "Ends In" style. */
function endsIn(ms: number): string {
  const d = splitDuration(ms);
  if (d.days >= 1) return `${pad(d.days)} Day${d.days === 1 ? "" : "s"}`;
  if (d.hours >= 1) return `${pad(d.hours)} Hour${d.hours === 1 ? "" : "s"}`;
  return `${pad(d.minutes)} M : ${pad(d.seconds)} S`;
}

export function LotteryTile({ game }: { game: Game }) {
  const now = useNow();
  const close = now == null ? null : salesCloseAt(game, openDrawNo(game, now));
  const thumb = gameThumb(game);
  return (
    <li>
      <Link
        href={`/lottery/${game.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_2px_8px_rgba(33,33,33,0.18)] transition-transform duration-200 hover:-translate-y-1 hover:shadow-lift"
      >
        {thumb ? (
          <div className="relative aspect-[4/3] overflow-hidden bg-night">
            <Image src={thumb} alt="" fill sizes="(min-width: 1024px) 190px, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
          </div>
        ) : (
          <div
            className="relative grid aspect-[4/3] place-items-center p-3"
            style={{ ...gameVars(game), background: "linear-gradient(160deg, color-mix(in srgb, var(--g-glow) 22%, white), color-mix(in srgb, var(--g-from) 14%, white))" }}
          >
            <span className="absolute inset-x-0 top-0 h-1.5 bg-game" aria-hidden />
            <GameLogo game={game} className="h-auto w-full" />
          </div>
        )}
        <div className="border-t border-ink-300/60 px-2 py-2.5 text-center">
          <p className="text-[15px] font-semibold leading-tight text-ink-900">{game.name}</p>
          <p className="mt-0.5 text-[13px] text-ink-700">
            Ends In: <strong className="font-semibold tabular-nums text-ink-900">{now == null || close == null ? "--" : endsIn(close - now)}</strong>
          </p>
        </div>
      </Link>
    </li>
  );
}
