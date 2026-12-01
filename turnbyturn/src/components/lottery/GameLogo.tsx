import { PALETTES, type Game } from "@/lib/games";

/**
 * Wordmark-style logos for the TBT sample draw games (original artwork).
 * Flat, no italics (the guideline reserves italics for the TBT wordmark), no metallic effects.
 */
const LOGOS: Record<string, { balls: string[]; line1: string; line2: string }> = {
  "turn-5": { balls: ["05", "49"], line1: "TURN 5", line2: "JACKPOT" },
  "daily-turn": { balls: ["05", "36"], line1: "DAILY", line2: "TURN" },
  "lucky-90": { balls: ["90"], line1: "LUCKY", line2: "5 / 90" },
  "quick-turn": { balls: ["Q"], line1: "QUICK", line2: "TURN" },
  "turn-6-bonus": { balls: ["06", "42"], line1: "TURN 6", line2: "BONUS" },
  "mega-turn": { balls: ["06", "45"], line1: "MEGA", line2: "TURN" },
  "evening-turn": { balls: ["05", "39"], line1: "EVENING", line2: "TURN" },
  "turbo-turn": { balls: ["T"], line1: "TURBO", line2: "TURN" },
  "midday-90": { balls: ["90"], line1: "MIDDAY", line2: "5 / 90" },
  "weekend-turn": { balls: ["05", "49"], line1: "WEEKEND", line2: "TURN" },
};

export function GameLogo({ game, tone = "light", className = "" }: { game: Game; tone?: "light" | "dark"; className?: string }) {
  const spec = LOGOS[game.slug] ?? { balls: [game.mark], line1: game.name.toUpperCase(), line2: "" };
  const pal = PALETTES[game.theme];
  const ink = tone === "dark" ? "#ffffff" : "#1a1433";
  const accent = tone === "dark" ? "#ffc83d" : pal.from;
  const ballFills = tone === "dark" ? ["#ffffff", "#ffc83d", pal.glow] : [pal.from, "#ffc83d", pal.to];
  const ballText = tone === "dark" ? [pal.to, "#1a1433", "#1a1433"] : ["#ffffff", "#1a1433", "#ffffff"];
  const single = spec.balls.length === 1;
  // Syne capitals run about 0.86em wide; size line 1 so it always fits the space right of the balls.
  const textX = single ? 92 : 104;
  const maxW = 250 - textX - 4;
  const size1 = Math.min(40, maxW / (Math.max(3, spec.line1.length) * 0.86));

  return (
    <svg viewBox="0 0 250 120" className={className} role="img" aria-label={game.name}>
      <g fontFamily="var(--font-display)" fontWeight={700}>
        {spec.balls.map((b, i) => {
          const r = single ? 34 : 25;
          const cx = single ? 46 : 32 + i * 34;
          const cy = single ? 60 : 44 + i * 30;
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill={ballFills[i % 3]} stroke={tone === "dark" ? pal.to : "#ffffff"} strokeWidth={3} />
              <circle cx={cx} cy={cy} r={r - 7} fill="none" stroke={ballText[i % 3]} strokeOpacity={0.25} strokeWidth={1.5} />
              <text x={cx} y={cy + (single ? 11 : 7)} textAnchor="middle" fontSize={single ? 30 : 20} fill={ballText[i % 3]}>
                {b}
              </text>
            </g>
          );
        })}
        <text x={textX} y={spec.line2 ? 64 : 74} fontSize={size1} fill={ink} letterSpacing="-0.5">
          {spec.line1}
        </text>
        {spec.line2 && (
          <text x={textX + 1} y={94} fontSize={Math.min(20, maxW / (spec.line2.length * 0.95))} fill={accent} letterSpacing="2">
            {spec.line2}
          </text>
        )}
      </g>
    </svg>
  );
}
