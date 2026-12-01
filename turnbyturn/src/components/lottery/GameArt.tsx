import type { Game, GameTheme } from "@/lib/games";
import { RingPattern } from "@/components/brand/Patterns";

export const themeBg: Record<GameTheme, string> = {
  willow: "bg-willow text-white",
  deep: "bg-green-deep text-white",
  ink: "bg-ink-900 text-white",
  // Ink 900 on Green Core is 4.41:1 — display-size text only.
  core: "bg-green-core text-ink-900",
};

const ringColor: Record<GameTheme, string> = {
  willow: "text-green-core",
  deep: "text-green-wash",
  ink: "text-green-core",
  core: "text-willow",
};

/** Flat game artwork: brand colour field, inclined ring pattern and the game's mark. */
export function GameArt({ game, className = "", compact }: { game: Game; className?: string; compact?: boolean }) {
  return (
    <div className={`relative isolate overflow-hidden ${themeBg[game.theme]} ${className}`}>
      <RingPattern id={`ring-${game.slug}${compact ? "-c" : ""}`} className={`absolute inset-0 -z-10 ${ringColor[game.theme]}`} opacity={0.22} />
      <div className="flex h-full flex-col justify-between p-4">
        <span
          className={`self-start rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${game.theme === "core" ? "bg-white text-ink-900" : "bg-white/12 text-white"}`}
        >
          {game.kind === "keno" ? "Fast draw" : game.kind === "nap" ? "Classic 5/90" : "Draw game"}
        </span>
        <span className={`font-display font-bold leading-none tracking-tight ${compact ? "text-5xl" : "text-6xl sm:text-7xl"}`}>{game.mark}</span>
      </div>
    </div>
  );
}
