import { drawUnique, randInt, seededRng } from "./rng";

/**
 * Sample TurnByTurn draw games. These are demo games: names, formats, schedules and prize
 * tables are placeholders to be replaced with the operator's approved game rules.
 * All times are West Africa Time (WAT, UTC+1, no daylight saving).
 */

export type GameKind = "lotto" | "nap" | "keno";
export type GameTheme = "sunset" | "coral" | "berry" | "amber" | "green" | "charcoal" | "crimson" | "emerald" | "mustard" | "clay";

/**
 * Game colours. `from` is the solid colour (white text ≥ 4.5:1), `to` the dark end of the
 * gradient, `glow` a decorative light accent. "green" and "emerald" use TBT greens; the rest are warm complements (no purple or blue).
 */
export const PALETTES: Record<GameTheme, { from: string; to: string; glow: string }> = {
  sunset: { from: "#c2410c", to: "#7c2d12", glow: "#ffc83d" },
  coral: { from: "#dc2626", to: "#450a0a", glow: "#ff9a3d" },
  berry: { from: "#be185d", to: "#500724", glow: "#ff6fae" },
  amber: { from: "#b45309", to: "#451a03", glow: "#ffc83d" },
  green: { from: "#047857", to: "#022c22", glow: "#9fdbc7" },
  charcoal: { from: "#292524", to: "#0c0a09", glow: "#ffc83d" },
  crimson: { from: "#9f1239", to: "#4c0519", glow: "#ff9a3d" },
  emerald: { from: "#15803d", to: "#052e16", glow: "#ffc83d" },
  mustard: { from: "#a16207", to: "#422006", glow: "#ffe08a" },
  clay: { from: "#b4532a", to: "#5c2210", glow: "#ff9a3d" },
};

/** Inline CSS variables for `.bg-game` and game-coloured controls. */
export function gameVars(game: { theme: GameTheme }): Record<string, string> {
  const p = PALETTES[game.theme];
  return { "--g-from": p.from, "--g-to": p.to, "--g-glow": p.glow, "--game": p.from };
}

export type Schedule =
  | { kind: "weekly"; /** minutes from Monday 00:00 WAT */ slots: number[]; label: string }
  | { kind: "interval"; minutes: number; label: string };

export interface Game {
  slug: string;
  /** 4-digit code used in draw IDs: TBT-0001-284 */
  code: string;
  name: string;
  /** Large mark shown on the game panel */
  mark: string;
  tagline: string;
  kind: GameKind;
  pool: number;
  drawn: number;
  pickMin: number;
  pickMax: number;
  bonus?: { name: string; pool: number };
  schedule: Schedule;
  /** Ticket sales close this many seconds before the draw */
  cutoffSec: number;
  stakes: number[];
  minStake: number;
  maxStake: number;
  theme: GameTheme;
  /** lotto: key "hits" or "hits+" (with bonus) -> multiplier, or "J" for jackpot */
  lottoTiers?: Record<string, number | "J">;
  /** nap: number of picks -> multiplier (all picks must be drawn) */
  napTable?: Record<number, number>;
  /** keno: spots -> hits -> multiplier */
  kenoTable?: Record<number, Record<number, number>>;
  jackpot?: { base: number; step: number; cycle: number; fullStake: number };
  rules: string[];
}

const DAY = 1440;
const daily = (...times: string[]) =>
  Array.from({ length: 7 }, (_, d) => times.map((t) => d * DAY + toMin(t))).flat().sort((a, b) => a - b);
const weekly = (days: number[], time: string) => days.map((d) => d * DAY + toMin(time)).sort((a, b) => a - b);
function toMin(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export const GAMES: Game[] = [
  {
    slug: "turn-5",
    code: "0001",
    name: "Turn 5 Jackpot",
    mark: "5/49",
    tagline: "Pick 5 + a Turn Ball. Twice a week, one big jackpot.",
    kind: "lotto",
    pool: 49,
    drawn: 5,
    pickMin: 5,
    pickMax: 5,
    bonus: { name: "Turn Ball", pool: 10 },
    // Wednesday and Saturday, 20:00 WAT (Monday = day 0)
    schedule: { kind: "weekly", slots: weekly([2, 5], "20:00"), label: "Wed & Sat, 20:00 WAT" },
    cutoffSec: 300,
    stakes: [100, 200, 500, 1000, 2000],
    minStake: 100,
    maxStake: 20000,
    theme: "sunset",
    lottoTiers: { "5+": "J", "5": 10000, "4+": 1000, "4": 150, "3+": 50, "3": 10, "2+": 4, "2": 1 },
    jackpot: { base: 50_000_000, step: 3_500_000, cycle: 10, fullStake: 1000 },
    rules: [
      "Pick 5 different numbers from 1 to 49 and 1 Turn Ball from 1 to 10.",
      "Each draw picks 5 main numbers and 1 Turn Ball.",
      "Prizes are your stake multiplied by the prize for your match. Match 2 or more to win.",
      "Match 5 + Turn Ball for the jackpot. Stakes of ₦1,000 or more win the full jackpot; smaller stakes win a share in proportion to the stake.",
      "Sales close 5 minutes before each draw.",
    ],
  },
  {
    slug: "daily-turn",
    code: "0002",
    name: "Daily Turn",
    mark: "5/36",
    tagline: "Pick 5 from 36. A draw every evening.",
    kind: "lotto",
    pool: 36,
    drawn: 5,
    pickMin: 5,
    pickMax: 5,
    schedule: { kind: "weekly", slots: daily("21:00"), label: "Every day, 21:00 WAT" },
    cutoffSec: 300,
    stakes: [50, 100, 200, 500, 1000],
    minStake: 50,
    maxStake: 20000,
    theme: "coral",
    lottoTiers: { "5": 25000, "4": 250, "3": 15, "2": 1 },
    rules: [
      "Pick 5 different numbers from 1 to 36.",
      "Each draw picks 5 numbers.",
      "Prizes are your stake multiplied by the prize for your match. Match 2 or more to win.",
      "Sales close 5 minutes before each draw.",
    ],
  },
  {
    slug: "lucky-90",
    code: "0003",
    name: "Lucky 90",
    mark: "90",
    tagline: "The classic 5/90. Pick 2 to 5 numbers, win when they all play.",
    kind: "nap",
    pool: 90,
    drawn: 5,
    pickMin: 2,
    pickMax: 5,
    schedule: { kind: "weekly", slots: daily("13:00", "19:00"), label: "Every day, 13:00 & 19:00 WAT" },
    cutoffSec: 120,
    stakes: [50, 100, 200, 500, 1000],
    minStake: 50,
    maxStake: 20000,
    theme: "berry",
    napTable: { 2: 240, 3: 2100, 4: 6000, 5: 44000 },
    rules: [
      "Pick 2, 3, 4 or 5 different numbers from 1 to 90.",
      "Each draw picks 5 numbers from 1 to 90.",
      "You win when every number you picked is drawn. The more numbers you pick, the bigger the prize.",
      "Sales close 2 minutes before each draw.",
    ],
  },
  {
    slug: "quick-turn",
    code: "0004",
    name: "Quick Turn",
    mark: "Q",
    tagline: "Pick 1 to 10 numbers from 80. A new draw every 5 minutes.",
    kind: "keno",
    pool: 80,
    drawn: 20,
    pickMin: 1,
    pickMax: 10,
    schedule: { kind: "interval", minutes: 5, label: "Every 5 minutes" },
    cutoffSec: 15,
    stakes: [50, 100, 200, 500],
    minStake: 50,
    maxStake: 5000,
    theme: "amber",
    kenoTable: {
      1: { 1: 3 },
      2: { 2: 12 },
      3: { 2: 1, 3: 40 },
      4: { 2: 1, 3: 5, 4: 100 },
      5: { 3: 2, 4: 15, 5: 400 },
      6: { 3: 1, 4: 5, 5: 60, 6: 1500 },
      7: { 4: 2, 5: 15, 6: 150, 7: 5000 },
      8: { 5: 8, 6: 50, 7: 500, 8: 15000 },
      9: { 5: 4, 6: 20, 7: 150, 8: 2500, 9: 30000 },
      10: { 0: 2, 5: 2, 6: 10, 7: 50, 8: 500, 9: 5000, 10: 100000 },
    },
    rules: [
      "Pick between 1 and 10 numbers (spots) from 1 to 80.",
      "Each draw picks 20 numbers.",
      "Your prize depends on how many spots you picked and how many of them are drawn. See the prize table.",
      "Sales close 15 seconds before each draw.",
    ],
  },
  {
    slug: "turn-6-bonus",
    code: "0005",
    name: "Turn 6 Bonus",
    mark: "6/42",
    tagline: "Pick 6 + a Bonus Ball. Tuesday and Friday nights.",
    kind: "lotto",
    pool: 42,
    drawn: 6,
    pickMin: 6,
    pickMax: 6,
    bonus: { name: "Bonus Ball", pool: 10 },
    schedule: { kind: "weekly", slots: weekly([1, 4], "20:30"), label: "Tue & Fri, 20:30 WAT" },
    cutoffSec: 300,
    stakes: [100, 200, 500, 1000, 2000],
    minStake: 100,
    maxStake: 20000,
    theme: "green",
    lottoTiers: { "6+": "J", "6": 20000, "5+": 2000, "5": 300, "4+": 60, "4": 15, "3+": 5, "3": 2 },
    jackpot: { base: 25_000_000, step: 1_500_000, cycle: 8, fullStake: 1000 },
    rules: [
      "Pick 6 different numbers from 1 to 42 and 1 Bonus Ball from 1 to 10.",
      "Each draw picks 6 main numbers and 1 Bonus Ball.",
      "Match 3 or more to win. Match 6 + Bonus Ball for the jackpot (full jackpot on stakes of ₦1,000 or more).",
      "Sales close 5 minutes before each draw.",
    ],
  },
  {
    slug: "mega-turn",
    code: "0006",
    name: "Mega Turn",
    mark: "6/45",
    tagline: "The big Sunday draw. Pick 6 from 45.",
    kind: "lotto",
    pool: 45,
    drawn: 6,
    pickMin: 6,
    pickMax: 6,
    schedule: { kind: "weekly", slots: weekly([6], "20:00"), label: "Sundays, 20:00 WAT" },
    cutoffSec: 600,
    stakes: [200, 500, 1000, 2000, 5000],
    minStake: 200,
    maxStake: 20000,
    theme: "charcoal",
    lottoTiers: { "6": "J", "5": 5000, "4": 200, "3": 10 },
    jackpot: { base: 120_000_000, step: 8_000_000, cycle: 12, fullStake: 1000 },
    rules: [
      "Pick 6 different numbers from 1 to 45.",
      "Each draw picks 6 numbers.",
      "Match 3 or more to win. Match all 6 for the jackpot (full jackpot on stakes of ₦1,000 or more).",
      "Sales close 10 minutes before each draw.",
    ],
  },
  {
    slug: "evening-turn",
    code: "0007",
    name: "Evening Turn",
    mark: "5/39",
    tagline: "Pick 5 from 39. Every evening at 19:30.",
    kind: "lotto",
    pool: 39,
    drawn: 5,
    pickMin: 5,
    pickMax: 5,
    schedule: { kind: "weekly", slots: daily("19:30"), label: "Every day, 19:30 WAT" },
    cutoffSec: 300,
    stakes: [50, 100, 200, 500, 1000],
    minStake: 50,
    maxStake: 20000,
    theme: "crimson",
    lottoTiers: { "5": 30000, "4": 300, "3": 15, "2": 1 },
    rules: [
      "Pick 5 different numbers from 1 to 39.",
      "Each draw picks 5 numbers.",
      "Match 2 or more to win.",
      "Sales close 5 minutes before each draw.",
    ],
  },
  {
    slug: "turbo-turn",
    code: "0008",
    name: "Turbo Turn",
    mark: "T",
    tagline: "Pick 1 to 8 numbers from 70. A draw every 3 minutes.",
    kind: "keno",
    pool: 70,
    drawn: 15,
    pickMin: 1,
    pickMax: 8,
    schedule: { kind: "interval", minutes: 3, label: "Every 3 minutes" },
    cutoffSec: 10,
    stakes: [50, 100, 200, 500],
    minStake: 50,
    maxStake: 5000,
    theme: "emerald",
    kenoTable: {
      1: { 1: 4 },
      2: { 2: 15 },
      3: { 2: 2, 3: 50 },
      4: { 2: 1, 3: 8, 4: 150 },
      5: { 3: 3, 4: 25, 5: 600 },
      6: { 3: 1, 4: 8, 5: 90, 6: 2500 },
      7: { 4: 3, 5: 20, 6: 250, 7: 8000 },
      8: { 5: 10, 6: 80, 7: 800, 8: 25000 },
    },
    rules: [
      "Pick between 1 and 8 numbers (spots) from 1 to 70.",
      "Each draw picks 15 numbers.",
      "Your prize depends on how many spots you picked and how many are drawn.",
      "Sales close 10 seconds before each draw.",
    ],
  },
  {
    slug: "midday-90",
    code: "0009",
    name: "Midday 90",
    mark: "90",
    tagline: "Classic 5/90 at lunchtime and teatime.",
    kind: "nap",
    pool: 90,
    drawn: 5,
    pickMin: 2,
    pickMax: 5,
    schedule: { kind: "weekly", slots: daily("11:00", "16:00"), label: "Every day, 11:00 & 16:00 WAT" },
    cutoffSec: 120,
    stakes: [50, 100, 200, 500, 1000],
    minStake: 50,
    maxStake: 20000,
    theme: "mustard",
    napTable: { 2: 240, 3: 2100, 4: 6000, 5: 44000 },
    rules: [
      "Pick 2, 3, 4 or 5 different numbers from 1 to 90.",
      "Each draw picks 5 numbers from 1 to 90.",
      "You win when every number you picked is drawn.",
      "Sales close 2 minutes before each draw.",
    ],
  },
  {
    slug: "weekend-turn",
    code: "0010",
    name: "Weekend Turn",
    mark: "5/49",
    tagline: "Pick 5 from 49. Saturday and Sunday evenings.",
    kind: "lotto",
    pool: 49,
    drawn: 5,
    pickMin: 5,
    pickMax: 5,
    schedule: { kind: "weekly", slots: weekly([5, 6], "18:00"), label: "Sat & Sun, 18:00 WAT" },
    cutoffSec: 300,
    stakes: [100, 200, 500, 1000, 2000],
    minStake: 100,
    maxStake: 20000,
    theme: "clay",
    lottoTiers: { "5": 50000, "4": 400, "3": 20, "2": 1 },
    rules: [
      "Pick 5 different numbers from 1 to 49.",
      "Each draw picks 5 numbers.",
      "Match 2 or more to win.",
      "Sales close 5 minutes before each draw.",
    ],
  },
];

/** Games featured on the home page, in the Infiniti-style "Lottery Games" block. */
export const FEATURED_GAMES = ["turn-5", "quick-turn"];
/** Games shown on the home "Results" cards. */
export const RESULT_GAMES = ["turn-5", "daily-turn", "lucky-90"];

export function getGame(slug: string): Game | undefined {
  return GAMES.find((g) => g.slug === slug);
}

/**
 * Thumbnail artwork (4:3, in `public/games/`). Games without one show their drawn logo instead.
 * To add one: save `<slug>.webp` at 1200×900 and list it here.
 */
const THUMBS: Record<string, string> = {
  "turn-5": "/games/turn-5.webp",
  "daily-turn": "/games/daily-turn.webp",
  "lucky-90": "/games/lucky-90.webp",
  "quick-turn": "/games/quick-turn.webp",
};

export function gameThumb(game: Game): string | undefined {
  return THUMBS[game.slug];
}

/* ------------------------------------------------------------------ */
/* Schedules                                                           */
/* ------------------------------------------------------------------ */

/** Monday 5 January 2026, 00:00 WAT. Draw number 0 is the first slot after this. */
export const EPOCH = Date.parse("2026-01-05T00:00:00+01:00");
const WEEK_MS = 7 * 86_400_000;

/** Time (epoch ms) of draw number n. */
export function drawTime(game: Game, n: number): number {
  const s = game.schedule;
  if (s.kind === "interval") return EPOCH + (n + 1) * s.minutes * 60_000;
  const len = s.slots.length;
  const week = Math.floor(n / len);
  return EPOCH + week * WEEK_MS + s.slots[((n % len) + len) % len] * 60_000;
}

/** Latest draw number whose draw time is <= t. */
export function lastDrawNo(game: Game, t: number): number {
  const s = game.schedule;
  if (s.kind === "interval") return Math.floor((t - EPOCH) / (s.minutes * 60_000)) - 1;
  const len = s.slots.length;
  const week = Math.floor((t - EPOCH) / WEEK_MS);
  const minute = (t - EPOCH - week * WEEK_MS) / 60_000;
  let count = 0;
  for (const slot of s.slots) if (slot <= minute) count++;
  return week * len + count - 1;
}

/** The draw currently accepting tickets. */
export function openDrawNo(game: Game, now: number): number {
  return lastDrawNo(game, now + game.cutoffSec * 1000) + 1;
}

export function salesCloseAt(game: Game, n: number): number {
  return drawTime(game, n) - game.cutoffSec * 1000;
}

export function drawId(game: Game, n: number): string {
  return `TBT-${game.code}-${n + 1}`;
}

/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */

export interface DrawResult {
  numbers: number[];
  bonus?: number;
}

const DRAW_SALT = "tbt-demo-draws-v1";

/** Deterministic simulated result for draw n. Same draw, same numbers, on every device. */
export function drawResult(game: Game, n: number): DrawResult {
  const rng = seededRng(DRAW_SALT, game.slug, n);
  const numbers = drawUnique(rng, game.drawn, game.pool).sort((a, b) => a - b);
  const bonus = game.bonus ? randInt(rng, 1, game.bonus.pool) : undefined;
  return { numbers, bonus };
}

const STATS: Record<string, { winners: [number, number]; avg: [number, number] }> = {
  "turn-5": { winners: [4000, 19000], avg: [600, 1400] },
  "daily-turn": { winners: [1500, 9000], avg: [500, 1200] },
  "lucky-90": { winners: [600, 4800], avg: [2500, 7000] },
  "quick-turn": { winners: [40, 420], avg: [400, 1800] },
};

/** Simulated winners and payout totals shown on results pages. */
export function drawStats(game: Game, n: number): { winners: number; payout: number } {
  const rng = seededRng("tbt-demo-stats-v1", game.slug, n);
  const cfg = STATS[game.slug] ?? { winners: [100, 1000], avg: [500, 1000] };
  const winners = randInt(rng, cfg.winners[0], cfg.winners[1]);
  const avg = randInt(rng, cfg.avg[0], cfg.avg[1]);
  return { winners, payout: Math.round((winners * avg) / 50) * 50 };
}

export function jackpotFor(game: Game, n: number): number | null {
  if (!game.jackpot) return null;
  const { base, step, cycle } = game.jackpot;
  return base + (((n % cycle) + cycle) % cycle) * step;
}

/** Headline prize for a game's open draw. */
export function headlinePrize(game: Game, n: number): { label: string; amount: number } {
  const jp = jackpotFor(game, n);
  if (jp) return { label: "Estimated jackpot", amount: jp };
  return { label: "Win up to", amount: topMultiplier(game) * game.stakes[game.stakes.length - 1] };
}

export function topMultiplier(game: Game): number {
  if (game.kind === "lotto") {
    return Math.max(...Object.values(game.lottoTiers ?? {}).filter((v): v is number => typeof v === "number"));
  }
  if (game.kind === "nap") return Math.max(...Object.values(game.napTable ?? {}));
  return Math.max(...Object.values(game.kenoTable ?? {}).flatMap((row) => Object.values(row)));
}

/* ------------------------------------------------------------------ */
/* Ticket lines                                                        */
/* ------------------------------------------------------------------ */

export interface Line {
  numbers: number[];
  bonus?: number;
  stake: number;
}

export interface LineOutcome {
  hits: number;
  bonusHit: boolean;
  multiplier: number;
  jackpot: boolean;
  payout: number;
}

export function evaluateLine(game: Game, line: Line, result: DrawResult, n: number): LineOutcome {
  const drawn = new Set(result.numbers);
  const hits = line.numbers.filter((x) => drawn.has(x)).length;
  const bonusHit = game.bonus != null && line.bonus != null && line.bonus === result.bonus;
  let multiplier = 0;
  let jackpot = false;
  let payout = 0;

  if (game.kind === "lotto") {
    const tier = game.lottoTiers?.[`${hits}${bonusHit ? "+" : ""}`] ?? (bonusHit ? game.lottoTiers?.[`${hits}`] : undefined);
    if (tier === "J") {
      jackpot = true;
      const jp = jackpotFor(game, n) ?? 0;
      const share = Math.min(1, line.stake / (game.jackpot?.fullStake ?? line.stake));
      payout = Math.round(jp * share);
    } else if (typeof tier === "number") {
      multiplier = tier;
      payout = Math.round(line.stake * tier);
    }
  } else if (game.kind === "nap") {
    if (hits === line.numbers.length) {
      multiplier = game.napTable?.[line.numbers.length] ?? 0;
      payout = line.stake * multiplier;
    }
  } else {
    multiplier = game.kenoTable?.[line.numbers.length]?.[hits] ?? 0;
    payout = line.stake * multiplier;
  }
  return { hits, bonusHit, multiplier, jackpot, payout };
}

/* ------------------------------------------------------------------ */
/* Odds                                                                 */
/* ------------------------------------------------------------------ */

function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

/** Probability that a line wins this tier. */
function tierProbability(game: Game, key: string, spots?: number): number {
  if (game.kind === "lotto") {
    const plus = key.endsWith("+");
    const m = parseInt(key, 10);
    const k = game.drawn;
    const pMain = (choose(k, m) * choose(game.pool - k, k - m)) / choose(game.pool, k);
    if (!game.bonus) return pMain;
    return plus ? pMain / game.bonus.pool : (pMain * (game.bonus.pool - 1)) / game.bonus.pool;
  }
  if (game.kind === "nap") {
    const p = parseInt(key, 10);
    return choose(game.pool - p, game.drawn - p) / choose(game.pool, game.drawn);
  }
  const s = spots ?? 1;
  const h = parseInt(key, 10);
  return (choose(game.drawn, h) * choose(game.pool - game.drawn, s - h)) / choose(game.pool, s);
}

export function fmtOdds(p: number): string {
  if (p <= 0) return "—";
  const oneIn = 1 / p;
  return oneIn < 10 ? `1 in ${oneIn.toFixed(1)}` : `1 in ${Math.round(oneIn).toLocaleString("en-NG")}`;
}

/** Odds of this line's top prize (jackpot, all numbers, or all spots). */
export function topPrizeOdds(game: Game, picks: number): string {
  if (game.kind === "lotto") return fmtOdds(tierProbability(game, `${game.drawn}${game.bonus ? "+" : ""}`));
  if (game.kind === "nap") return fmtOdds(tierProbability(game, `${picks}`));
  return fmtOdds(tierProbability(game, `${picks}`, picks));
}

/** Rows for the prize table on the rules panel, with odds per line. */
export function prizeRows(game: Game): Array<{ match: string; prize: string; odds: string }> {
  const x = (m: number) => `${m.toLocaleString("en-NG")}× stake`;
  if (game.kind === "lotto") {
    return Object.entries(game.lottoTiers ?? {}).map(([k, v]) => ({
      match: k.endsWith("+") ? `${k.slice(0, -1)} + ${game.bonus?.name ?? "bonus"}` : `${k} numbers`,
      prize: v === "J" ? "Jackpot" : x(v),
      odds: fmtOdds(tierProbability(game, k)),
    }));
  }
  if (game.kind === "nap") {
    return Object.entries(game.napTable ?? {}).map(([k, v]) => ({ match: `Pick ${k}, all ${k} drawn`, prize: x(v), odds: fmtOdds(tierProbability(game, k)) }));
  }
  return Object.entries(game.kenoTable ?? {}).map(([spots, row]) => ({
    match: `${spots} spot${spots === "1" ? "" : "s"}`,
    prize: Object.entries(row)
      .map(([hits, m]) => `${hits} hit${hits === "1" ? "" : "s"}: ${m.toLocaleString("en-NG")}×`)
      .join(" · "),
    odds: `${spots}/${spots}: ${fmtOdds(tierProbability(game, spots, Number(spots)))}`,
  }));
}

export function pickInstruction(game: Game): string {
  if (game.kind === "lotto") {
    return game.bonus
      ? `Pick ${game.pickMin} numbers from 1–${game.pool} and 1 ${game.bonus.name} from 1–${game.bonus.pool}.`
      : `Pick ${game.pickMin} numbers from 1–${game.pool}.`;
  }
  if (game.kind === "nap") return `Pick ${game.pickMin} to ${game.pickMax} numbers from 1–${game.pool}.`;
  return `Pick ${game.pickMin} to ${game.pickMax} spots from 1–${game.pool}.`;
}

/** Random valid selection for "Quick pick", using the caller's RNG (Math.random in event handlers). */
export function quickPick(game: Game, rng: () => number, count?: number): { numbers: number[]; bonus?: number } {
  const n = Math.min(game.pickMax, Math.max(game.pickMin, count ?? game.pickMin));
  const numbers = drawUnique(rng, n, game.pool).sort((a, b) => a - b);
  const bonus = game.bonus ? randInt(rng, 1, game.bonus.pool) : undefined;
  return { numbers, bonus };
}
