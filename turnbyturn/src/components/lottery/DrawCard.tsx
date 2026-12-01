"use client";

import Link from "next/link";
import { CalendarBlank } from "@phosphor-icons/react";
import { useNow } from "@/lib/hooks";
import { drawId, drawTime, headlinePrize, openDrawNo, type Game } from "@/lib/games";
import { fmtTime, fmtWeekday, fmtDate, naira } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { CountdownBoxes } from "@/components/ui/Countdown";
import { salesCloseAt } from "@/lib/games";
import { GameArt } from "./GameArt";

/** Home/lobby card: next draw, live countdown, headline prize, play button. */
export function DrawCard({ game }: { game: Game }) {
  const now = useNow();
  const n = now == null ? null : openDrawNo(game, now);
  const prize = n == null ? null : headlinePrize(game, n);
  const at = n == null ? null : drawTime(game, n);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-lift">
      <Link href={`/lottery/${game.slug}`} className="block" tabIndex={-1} aria-hidden>
        <GameArt game={game} className="h-36" compact />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl">
          <Link href={`/lottery/${game.slug}`} className="hover:underline">
            {game.name}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-600">
          <CalendarBlank weight="fill" className="size-4 text-green-deep" aria-hidden />
          {at == null ? "Loading next draw…" : `${fmtWeekday(at)} ${fmtDate(at)}, ${fmtTime(at)} WAT`}
        </p>
        <p className="mt-0.5 font-mono text-xs text-ink-600">{n == null ? " " : `Draw ${drawId(game, n)}`}</p>
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-600">Sales close in</p>
          <CountdownBoxes target={n == null ? null : salesCloseAt(game, n)} tone="light" size="sm" />
        </div>
        <div className="mt-auto pt-4">
          <div className="border-t border-ink-300/60 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-600">{prize?.label ?? "Top prize"}</p>
            <p className="font-display text-2xl font-bold text-green-deep">{prize ? naira(prize.amount) : "—"}</p>
          </div>
          <ButtonLink href={`/lottery/${game.slug}`} className="mt-4 w-full">
            Play now
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
