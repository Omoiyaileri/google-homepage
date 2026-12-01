import { pad } from "@/lib/format";

export type BallTone = "drawn" | "bonus" | "hit" | "miss" | "dark" | "pick";
export type BallSize = "xs" | "sm" | "md" | "lg";

const tones: Record<BallTone, string> = {
  // Ink 900 on white with a Green Core ring
  drawn: "bg-white text-ink-900 ring-2 ring-green-core ring-inset",
  // Inked Willow on Green Wash (8.97:1) with a Green Core ring — passes at every size
  bonus: "bg-green-wash text-willow ring-2 ring-green-core ring-inset font-bold",
  hit: "bg-green-deep text-white",
  miss: "bg-paper text-ink-600 ring-1 ring-inset ring-ink-300",
  dark: "bg-white/10 text-white ring-1 ring-inset ring-white/30",
  pick: "bg-willow text-white",
};

const sizes: Record<BallSize, string> = {
  xs: "size-7 text-xs",
  sm: "size-9 text-sm",
  md: "size-11 text-[17px]",
  lg: "size-14 text-xl",
};

export function Ball({ n, tone = "drawn", size = "md", className = "", label, style }: { n: number; tone?: BallTone; size?: BallSize; className?: string; label?: string; style?: React.CSSProperties }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full font-mono font-semibold tabular-nums ${tones[tone]} ${sizes[size]} ${className}`}
      aria-label={label}
      style={style}
    >
      {pad(n)}
    </span>
  );
}

export function BallRow({
  numbers,
  bonus,
  bonusName,
  size = "md",
  highlight,
  tone = "drawn",
  animate,
}: {
  numbers: number[];
  bonus?: number;
  bonusName?: string;
  size?: BallSize;
  /** Numbers to show as hits; others shown as misses. */
  highlight?: number[];
  tone?: BallTone;
  animate?: boolean;
}) {
  const hits = highlight ? new Set(highlight) : null;
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="list" aria-label={`Numbers ${numbers.join(", ")}${bonus != null ? `, ${bonusName ?? "bonus"} ${bonus}` : ""}`}>
      {numbers.map((n, i) => (
        <span role="listitem" key={`${n}-${i}`}>
          <Ball
            n={n}
            size={size}
            tone={hits ? (hits.has(n) ? "hit" : "miss") : tone}
            className={animate ? "animate-ball-in" : ""}
            style={animate ? { animationDelay: `${i * 70}ms` } : undefined}
          />
        </span>
      ))}
      {bonus != null && (
        <>
          <span className="px-0.5 font-semibold text-ink-600" aria-hidden>
            +
          </span>
          <span role="listitem">
            <Ball n={bonus} tone="bonus" size={size} label={`${bonusName ?? "Bonus"} ${bonus}`} />
          </span>
        </>
      )}
    </div>
  );
}
