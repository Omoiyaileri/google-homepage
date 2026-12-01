/**
 * TBT casino catalogue.
 *
 * The "TBT Originals" below are original demo slots built for this site. To show a licensed
 * provider's game instead, add an entry with `image` (the provider's tile artwork, e.g. a file in
 * /public/providers/) and `launchUrl` (the provider's game launch link). Tiles then use the
 * provider artwork and the game page loads the provider's game in a frame, the way white-label
 * lottery platforms embed third-party games.
 */

export type SymbolName =
  | "Clover" | "Crown" | "Diamond" | "Bell" | "Star" | "Fire" | "Lightning" | "Cherries" | "Coins"
  | "CurrencyNgn" | "Horse" | "Moon" | "Sun" | "Fish" | "Rocket" | "DiceFive" | "Spade" | "Heart"
  | "Club" | "MusicNotes" | "Gift" | "Trophy" | "TreePalm" | "FlowerLotus" | "Butterfly" | "Bird"
  | "Lightbulb" | "Planet" | "Anchor" | "Sparkle" | "Medal" | "Orange" | "Storefront" | "Cards";

export type CasinoCategory = "slots" | "jackpot" | "classic" | "new";

export interface CasinoGame {
  slug: string;
  name: string;
  provider: string;
  categories: CasinoCategory[];
  /** Tile colours: [background top, background bottom, accent] */
  colors: [string, string, string];
  /** Six reel symbols, rarest first. The first is the tile's hero symbol. */
  symbols: [SymbolName, SymbolName, SymbolName, SymbolName, SymbolName, SymbolName];
  /** Licensed provider tile artwork (optional). */
  image?: string;
  /** Licensed provider launch URL (optional). */
  launchUrl?: string;
}

const W = "#003322"; // Inked Willow
const D = "#005c3d"; // Green Deep
const C = "#009966"; // Green Core
const G = "#9fdbc7"; // Green Wash
const K = "#212121"; // Ink 900
const K7 = "#3d3d3d"; // Ink 700

export const CASINO_GAMES: CasinoGame[] = [
  { slug: "clover-turn", name: "Clover Turn", provider: "TBT Originals", categories: ["slots", "jackpot"], colors: [D, W, G], symbols: ["Clover", "Crown", "Diamond", "Bell", "Cherries", "Coins"] },
  { slug: "naira-nights", name: "Naira Nights", provider: "TBT Originals", categories: ["slots", "new"], colors: [K, W, C], symbols: ["CurrencyNgn", "Moon", "Star", "Diamond", "Bell", "Coins"] },
  { slug: "lucky-stallion", name: "Lucky Stallion", provider: "TBT Originals", categories: ["slots"], colors: [W, K, G], symbols: ["Horse", "Trophy", "Medal", "Crown", "Clover", "Coins"] },
  { slug: "lagos-lights", name: "Lagos Lights", provider: "TBT Originals", categories: ["slots", "new"], colors: [C, D, "#ffffff"], symbols: ["Lightbulb", "Star", "MusicNotes", "Diamond", "Bell", "Cherries"] },
  { slug: "diamond-drift", name: "Diamond Drift", provider: "TBT Originals", categories: ["slots", "jackpot"], colors: [K7, K, G], symbols: ["Diamond", "Crown", "Sparkle", "Star", "Bell", "Coins"] },
  { slug: "seven-streak", name: "Seven Streak", provider: "TBT Originals", categories: ["classic"], colors: [D, K, G], symbols: ["Star", "Bell", "Cherries", "Orange", "Clover", "Coins"] },
  { slug: "emerald-rush", name: "Emerald Rush", provider: "TBT Originals", categories: ["slots", "jackpot"], colors: [C, W, G], symbols: ["Diamond", "Clover", "Crown", "Sparkle", "Bell", "Coins"] },
  { slug: "turn-wheel", name: "Turn Wheel", provider: "TBT Originals", categories: ["classic", "jackpot"], colors: [W, D, G], symbols: ["Sun", "Star", "Clover", "Bell", "Cherries", "Coins"] },
  { slug: "bell-rally", name: "Bell Rally", provider: "TBT Originals", categories: ["classic"], colors: [K, D, G], symbols: ["Bell", "Star", "Cherries", "Orange", "Clover", "Coins"] },
  { slug: "star-turn", name: "Star Turn", provider: "TBT Originals", categories: ["slots"], colors: [D, C, "#ffffff"], symbols: ["Star", "Planet", "Rocket", "Sparkle", "Moon", "Coins"] },
  { slug: "fire-turn", name: "Fire Turn", provider: "TBT Originals", categories: ["slots", "new"], colors: [K, K7, G], symbols: ["Fire", "Lightning", "Star", "Crown", "Bell", "Coins"] },
  { slug: "storm-turn", name: "Storm Turn", provider: "TBT Originals", categories: ["slots", "jackpot"], colors: [W, K, C], symbols: ["Lightning", "Moon", "Star", "Diamond", "Bell", "Coins"] },
  { slug: "palm-paradise", name: "Palm Paradise", provider: "TBT Originals", categories: ["slots"], colors: [C, D, G], symbols: ["TreePalm", "Sun", "Fish", "FlowerLotus", "Orange", "Coins"] },
  { slug: "deep-blue-turn", name: "Deep Blue Turn", provider: "TBT Originals", categories: ["slots", "new"], colors: [D, W, G], symbols: ["Anchor", "Fish", "Diamond", "Star", "Sparkle", "Coins"] },
  { slug: "rocket-turn", name: "Rocket Turn", provider: "TBT Originals", categories: ["slots"], colors: [K, W, G], symbols: ["Rocket", "Planet", "Star", "Lightning", "Sparkle", "Coins"] },
  { slug: "lucky-dice", name: "Lucky Dice", provider: "TBT Originals", categories: ["classic"], colors: [W, K7, G], symbols: ["DiceFive", "Clover", "Star", "Bell", "Cherries", "Coins"] },
  { slug: "spade-royale", name: "Spade Royale", provider: "TBT Originals", categories: ["classic", "jackpot"], colors: [K, W, G], symbols: ["Crown", "Spade", "Heart", "Diamond", "Club", "Coins"] },
  { slug: "coin-cascade", name: "Coin Cascade", provider: "TBT Originals", categories: ["slots", "jackpot"], colors: [D, K, G], symbols: ["Coins", "CurrencyNgn", "Crown", "Diamond", "Bell", "Star"] },
  { slug: "night-market", name: "Night Market", provider: "TBT Originals", categories: ["slots", "new"], colors: [K7, W, G], symbols: ["Storefront", "Moon", "Lightbulb", "Gift", "Orange", "Coins"] },
  { slug: "afrobeat-spins", name: "Afrobeat Spins", provider: "TBT Originals", categories: ["slots", "new"], colors: [C, K, "#ffffff"], symbols: ["MusicNotes", "Star", "Heart", "Sparkle", "Bell", "Coins"] },
  { slug: "butterfly-garden", name: "Butterfly Garden", provider: "TBT Originals", categories: ["slots"], colors: [G, C, W], symbols: ["Butterfly", "FlowerLotus", "Bird", "Sun", "Clover", "Coins"] },
  { slug: "clover-jackpot", name: "Clover Jackpot", provider: "TBT Originals", categories: ["jackpot", "classic"], colors: [W, C, G], symbols: ["Clover", "Trophy", "Crown", "Bell", "Cherries", "Coins"] },
  { slug: "twin-turns", name: "Twin Turns", provider: "TBT Originals", categories: ["classic"], colors: [D, W, "#ffffff"], symbols: ["Medal", "Star", "Bell", "Cherries", "Orange", "Coins"] },
  { slug: "moonlight-turn", name: "Moonlight Turn", provider: "TBT Originals", categories: ["slots", "jackpot"], colors: [K, D, G], symbols: ["Moon", "Star", "Sparkle", "Diamond", "Bell", "Coins"] },
  { slug: "card-turn", name: "Card Turn", provider: "TBT Originals", categories: ["classic"], colors: [W, K, C], symbols: ["Cards", "Spade", "Heart", "Club", "Diamond", "Coins"] },
];

export const CASINO_TABS: Array<{ id: CasinoCategory | "all"; label: string }> = [
  { id: "all", label: "All games" },
  { id: "slots", label: "Video slots" },
  { id: "jackpot", label: "Jackpot" },
  { id: "classic", label: "Classic" },
  { id: "new", label: "New" },
];

export function getCasinoGame(slug: string) {
  return CASINO_GAMES.find((g) => g.slug === slug);
}

/* ------------------------------------------------------------------ */
/* Slot maths: 3 reels × 3 rows, 5 paylines.                            */
/* ------------------------------------------------------------------ */

/** Symbol weights, rarest first (out of 24). */
export const SYMBOL_WEIGHTS = [1, 2, 3, 4, 6, 8];
/** Three-of-a-kind pays, as a multiple of the line bet. RTP ≈ 95%. */
export const SYMBOL_PAYS = [300, 150, 70, 35, 16, 8];
/** Row index on each of the 3 reels, per payline. */
export const PAYLINES: Array<[number, number, number]> = [
  [1, 1, 1],
  [0, 0, 0],
  [2, 2, 2],
  [0, 1, 2],
  [2, 1, 0],
];
export const LINE_BETS = [10, 20, 50, 100, 200];
export const DEMO_CREDITS = 10_000;

export function pickSymbol(rng: () => number): number {
  const total = SYMBOL_WEIGHTS.reduce((a, b) => a + b, 0);
  let x = rng() * total;
  for (let i = 0; i < SYMBOL_WEIGHTS.length; i++) {
    x -= SYMBOL_WEIGHTS[i];
    if (x < 0) return i;
  }
  return SYMBOL_WEIGHTS.length - 1;
}

/** grid[reel][row] = symbol index */
export function spinGrid(rng: () => number): number[][] {
  return [0, 1, 2].map(() => [0, 1, 2].map(() => pickSymbol(rng)));
}

export function evaluateGrid(grid: number[][], lineBet: number): { win: number; lines: number[] } {
  let win = 0;
  const lines: number[] = [];
  PAYLINES.forEach((rows, li) => {
    const s = grid.map((reel, r) => reel[rows[r]]);
    if (s[0] === s[1] && s[1] === s[2]) {
      win += SYMBOL_PAYS[s[0]] * lineBet;
      lines.push(li);
    }
  });
  return { win, lines };
}

/* ------------------------------------------------------------------ */
/* Progressive jackpot ticker (simulated, the same on every device).    */
/* ------------------------------------------------------------------ */

const JP_EPOCH = Date.parse("2026-01-05T00:00:00+01:00");
const JP_CYCLE_MS = 9 * 86_400_000;

export function progressiveJackpot(now: number): number {
  const t = (((now - JP_EPOCH) % JP_CYCLE_MS) + JP_CYCLE_MS) % JP_CYCLE_MS;
  return 13_000_000 + Math.floor(t / 1000) * 7;
}
