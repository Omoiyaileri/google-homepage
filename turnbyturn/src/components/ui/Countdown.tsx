"use client";

import { useNow } from "@/lib/hooks";
import { pad, splitDuration } from "@/lib/format";
import { openDrawNo, salesCloseAt, type Game } from "@/lib/games";

type Tone = "light" | "dark";

/** HH : MM : SS boxes (with days when more than 24h away). */
export function CountdownBoxes({ target, tone = "dark", size = "md" }: { target: number | null; tone?: Tone; size?: "sm" | "md" }) {
  const now = useNow();
  const ready = now != null && target != null;
  const d = splitDuration(ready ? target - now : 0);
  const parts: Array<[string, string]> = [
    ...(ready && d.days > 0 ? ([[String(d.days), "days"]] as Array<[string, string]>) : []),
    [ready ? pad(d.hours) : "--", "hrs"],
    [ready ? pad(d.minutes) : "--", "min"],
    [ready ? pad(d.seconds) : "--", "sec"],
  ];
  const box =
    tone === "dark"
      ? "bg-white text-ink-900"
      : "bg-willow text-white";
  const label = tone === "dark" ? "text-white/80" : "text-ink-600";
  const dim = size === "sm" ? "min-w-9 h-9 text-base" : "min-w-11 h-11 text-lg";
  return (
    <div className="flex items-start gap-1.5" role="timer" aria-live="off" aria-label={ready ? `${d.days ? `${d.days} days ` : ""}${d.hours} hours ${d.minutes} minutes ${d.seconds} seconds` : "Loading countdown"}>
      {parts.map(([v, l], i) => (
        <div key={l} className="flex items-start gap-1.5">
          {i > 0 && <span className={`pt-2 font-bold ${tone === "dark" ? "text-white/70" : "text-ink-600"}`} aria-hidden>:</span>}
          <div className="flex flex-col items-center">
            <span className={`grid place-items-center rounded-lg px-1.5 font-mono font-semibold tabular-nums ${box} ${dim}`}>{v}</span>
            <span className={`mt-1 text-[11px] font-medium uppercase tracking-wide ${label}`}>{l}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Live countdown to the close of a game's open draw. Rolls over to the next draw automatically. */
export function GameCountdown({ game, tone = "dark", size = "md" }: { game: Game; tone?: Tone; size?: "sm" | "md" }) {
  const now = useNow();
  const target = now == null ? null : salesCloseAt(game, openDrawNo(game, now));
  return <CountdownBoxes target={target} tone={tone} size={size} />;
}

/** Compact "4m 05s" text countdown. */
export function InlineCountdown({ game, className = "" }: { game: Game; className?: string }) {
  const now = useNow();
  if (now == null) return <span className={className}>--</span>;
  const d = splitDuration(salesCloseAt(game, openDrawNo(game, now)) - now);
  const text = d.days > 0 ? `${d.days}d ${d.hours}h` : d.hours > 0 ? `${d.hours}h ${pad(d.minutes)}m` : `${d.minutes}m ${pad(d.seconds)}s`;
  return <span className={`tabular-nums ${className}`}>{text}</span>;
}
