"use client";

import { useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { useNow } from "@/lib/hooks";
import { drawId, drawResult, drawStats, drawTime, getGame, lastDrawNo, type Game } from "@/lib/games";
import { fmtDateTime, int, isoDay, lagosDayStart, naira } from "@/lib/format";
import { BallRow } from "@/components/ui/Ball";
import { Button } from "@/components/ui/Button";

/** Past draws for one game, newest first, with "load older" paging and a date jump. */
export function DrawHistory({ slug, pageSize = 10, showStats = true, allowDateJump = true }: { slug: string; pageSize?: number; showStats?: boolean; allowDateJump?: boolean }) {
  const game = getGame(slug)!;
  const now = useNow(10_000);
  const [count, setCount] = useState(pageSize);
  const [anchor, setAnchor] = useState<number | null>(null);
  const [date, setDate] = useState("");

  if (now == null) {
    return (
      <div className="space-y-3" aria-busy>
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
    );
  }

  const latest = lastDrawNo(game, anchor ?? now);
  const first = Math.max(0, latest - count + 1);
  const draws = latest < 0 ? [] : Array.from({ length: latest - first + 1 }, (_, i) => latest - i);

  return (
    <div>
      {allowDateJump && (
        <form
          className="mb-5 flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!date) {
              setAnchor(null);
              return;
            }
            // End of the chosen Lagos day, capped at now.
            setAnchor(Math.min(now, lagosDayStart(date) + 86_400_000 - 1));
            setCount(pageSize);
          }}
        >
          <label className="text-sm font-semibold">
            <span className="mb-1 block">Draws on or before</span>
            <input type="date" value={date} max={isoDay(now)} onChange={(e) => setDate(e.target.value)} className="min-h-11 rounded-xl border-2 border-ink-300 bg-white px-3 focus:border-green-deep focus:outline-none" />
          </label>
          <Button type="submit" variant="outline">
            <MagnifyingGlass weight="bold" className="size-4" aria-hidden /> Show draws
          </Button>
          {anchor != null && (
            <Button
              variant="ghost"
              onClick={() => {
                setAnchor(null);
                setDate("");
                setCount(pageSize);
              }}
            >
              Back to latest
            </Button>
          )}
        </form>
      )}

      {draws.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-ink-700 shadow-card">No draws yet for this date.</p>
      ) : (
        <ol className="space-y-3">
          {draws.map((n) => (
            <DrawRow key={n} game={game} n={n} showStats={showStats} />
          ))}
        </ol>
      )}
      {first > 0 && draws.length > 0 && (
        <div className="mt-5 flex justify-center">
          <Button variant="outline" onClick={() => setCount((c) => c + pageSize)}>
            Load older draws
          </Button>
        </div>
      )}
    </div>
  );
}

function DrawRow({ game, n, showStats }: { game: Game; n: number; showStats: boolean }) {
  const r = drawResult(game, n);
  const stats = drawStats(game, n);
  return (
    <li className="grid gap-3 rounded-2xl bg-white p-4 shadow-card sm:grid-cols-[12rem_minmax(0,1fr)_auto] sm:items-center sm:p-5">
      <div>
        <p className="font-mono text-sm font-semibold">{drawId(game, n)}</p>
        <p className="text-sm text-ink-600">{fmtDateTime(drawTime(game, n))}</p>
      </div>
      <BallRow numbers={r.numbers} bonus={r.bonus} bonusName={game.bonus?.name} size={game.drawn > 10 ? "xs" : "sm"} />
      {showStats && (
        <dl className="flex gap-6 text-sm sm:justify-end sm:text-right">
          <div>
            <dt className="text-ink-600">Winners</dt>
            <dd className="font-mono font-semibold">{int(stats.winners)}</dd>
          </div>
          <div>
            <dt className="text-ink-600">Payout</dt>
            <dd className="font-mono font-semibold">{naira(stats.payout)}</dd>
          </div>
        </dl>
      )}
    </li>
  );
}
