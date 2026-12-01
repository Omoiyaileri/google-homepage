/**
 * TBT brand patterns (guideline p.18).
 * 1. Dot clover: halftone dots that together form a four-leaf clover.
 * 2. Inclined rings: repeated tilted ellipse arcs, "playing in turns".
 * Both are decorative and hidden from assistive technology.
 */

export function DotClover({
  cols = 34,
  rows = 20,
  className = "",
  color = "currentColor",
}: {
  cols?: number;
  rows?: number;
  className?: string;
  color?: string;
}) {
  const gap = 10;
  const w = cols * gap;
  const h = rows * gap;
  const dots: Array<{ x: number; y: number; r: number }> = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = i * gap + gap / 2 + (j % 2 ? gap / 4 : -gap / 4);
      const y = j * gap + gap / 2;
      // Normalise to [-1, 1] with the clover centred.
      const u = (x - w / 2) / (w / 2);
      const v = (y - h / 2) / (h / 2);
      const r = Math.hypot(u, v * 1.15);
      const theta = Math.atan2(v, u);
      // Four-petal rose, turned 45° so the leaves sit on the diagonals.
      const petal = Math.abs(Math.sin(2 * theta)) * 0.95 + 0.05;
      const inside = r / petal;
      const strength = inside < 1 ? 1 - inside * 0.75 : Math.max(0, 0.25 - (inside - 1) * 0.35);
      const radius = 0.5 + strength * 3.6;
      if (radius > 0.55) dots.push({ x: Math.round(x * 10) / 10, y, r: Math.round(radius * 100) / 100 });
    }
  }
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden focusable="false" preserveAspectRatio="xMidYMid slice">
      <g fill={color}>
        {dots.map((d, k) => (
          <circle key={k} cx={d.x} cy={d.y} r={d.r} />
        ))}
      </g>
    </svg>
  );
}

export function RingPattern({ id, className = "", color = "currentColor", opacity = 1 }: { id: string; className?: string; color?: string; opacity?: number }) {
  return (
    <svg className={className} aria-hidden focusable="false" width="100%" height="100%">
      <defs>
        <pattern id={id} width="56" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
          {/* An inclined ellipse with a break on the right: one turn, then the next. */}
          <path
            d="M44 9.5c-3.2-3.8-10.4-6-18.2-4.9C14.6 6.2 6.1 12.4 7 18.6c.8 5.4 9.3 8.6 19.8 7.4 7.4-.9 13.6-3.9 16.6-7.7"
            fill="none"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity={opacity}
            transform="rotate(-23.5 26 16)"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Two large tilted rings, echoing the logo ellipse, for hero corners. */
export function OrbitRings({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 400" className={className} aria-hidden focusable="false" fill="none">
      <g transform="rotate(-23.5 300 200)" strokeLinecap="round">
        <path d="M520 150c-30-80-170-120-300-90S20 170 60 250s200 110 330 80 170-90 150-150" stroke="currentColor" strokeWidth="14" strokeDasharray="620 40 300 60" />
        <path d="M470 175c-25-55-125-80-215-60S110 195 135 245s140 70 230 50 120-60 105-120" stroke="currentColor" strokeWidth="6" strokeDasharray="420 30 200 40" opacity="0.6" />
      </g>
    </svg>
  );
}
