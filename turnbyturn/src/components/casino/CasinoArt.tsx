import {
  Anchor, Bell, Bird, Butterfly, Cards, Cherries, Clover, Club, Coins, Crown, CurrencyNgn, Diamond, DiceFive, Fire, Fish,
  FlowerLotus, Gift, Heart, Horse, Lightbulb, Lightning, Medal, Moon, MusicNotes, Orange, Planet, Rocket, Spade, Sparkle,
  Star, Storefront, Sun, TreePalm, Trophy,
} from "@phosphor-icons/react/ssr";
import type { CasinoGame, SymbolName } from "@/lib/casino";
import { DotClover } from "@/components/brand/Patterns";

const ICONS: Record<SymbolName, typeof Clover> = {
  Clover, Crown, Diamond, Bell, Star, Fire, Lightning, Cherries, Coins, CurrencyNgn, Horse, Moon, Sun, Fish, Rocket, DiceFive,
  Spade, Heart, Club, MusicNotes, Gift, Trophy, TreePalm, FlowerLotus, Butterfly, Bird, Lightbulb, Planet, Anchor, Sparkle,
  Medal, Orange, Storefront, Cards,
};

export function SymbolIcon({ name, className = "", color }: { name: SymbolName; className?: string; color?: string }) {
  const Icon = ICONS[name];
  return <Icon weight="fill" className={className} color={color} aria-hidden />;
}

/** Portrait tile artwork for a casino game: provider artwork when supplied, otherwise TBT original art. */
export function CasinoArt({ game, className = "" }: { game: CasinoGame; className?: string }) {
  if (game.image) {
    // Licensed provider artwork, supplied by the operator.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={game.image} alt={game.name} className={`aspect-[3/4] w-full object-cover ${className}`} loading="lazy" />;
  }
  const [top, bottom, accent] = game.colors;
  const [hero, s2, s3] = game.symbols;
  return (
    <div
      className={`relative isolate aspect-[3/4] w-full overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 70% at 50% 30%, ${top} 0%, ${bottom} 100%)` }}
    >
      <DotClover className="absolute inset-0 -z-10 h-full w-full opacity-30" color={accent} cols={18} rows={24} />
      <div className="absolute left-1/2 top-[12%] w-[52%] -translate-x-1/2">
        <span className="absolute inset-0 -z-10 scale-110 rounded-full blur-2xl" style={{ background: accent, opacity: 0.35 }} />
        <SymbolIcon name={hero} className="h-auto w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)]" color={accent} />
      </div>
      <div className="absolute left-[7%] top-[50%] w-[20%] -rotate-12 opacity-90">
        <SymbolIcon name={s2} className="h-auto w-full" color="#ffffff" />
      </div>
      <div className="absolute right-[7%] top-[44%] w-[18%] rotate-12 opacity-90">
        <SymbolIcon name={s3} className="h-auto w-full" color="#ffffff" />
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-3 pb-3 pt-10 text-center">
        <p className="font-display text-[clamp(1rem,2.2vw,1.5rem)] font-bold uppercase leading-none tracking-tight text-white [text-shadow:0_2px_0_rgba(0,0,0,0.35)]">
          {game.name}
        </p>
      </div>
      <div className="absolute left-2 top-2 flex gap-1">
        {game.categories.includes("jackpot") && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-willow">Jackpot</span>}
        {game.categories.includes("new") && <span className="rounded-full bg-green-wash px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-willow">New</span>}
      </div>
    </div>
  );
}
