"use client";

import Link from "next/link";
import { useState } from "react";
import { CASINO_GAMES, CASINO_TABS, type CasinoCategory, type CasinoGame } from "@/lib/casino";
import { CasinoArt } from "./CasinoArt";

export function CasinoTile({ game, showDemoLink = true }: { game: CasinoGame; showDemoLink?: boolean }) {
  return (
    <li className="group">
      <Link href={`/casino/${game.slug}`} className="block overflow-hidden rounded-xl shadow-card transition-transform duration-200 group-hover:-translate-y-1 group-hover:shadow-lift">
        <CasinoArt game={game} />
        <span className="sr-only">Play {game.name}</span>
      </Link>
      {showDemoLink && (
        <Link href={`/casino/${game.slug}`} className="mt-2 block text-center text-xs font-semibold text-green-deep hover:underline">
          Try for free demo
        </Link>
      )}
    </li>
  );
}

export function CasinoLobby() {
  const [tab, setTab] = useState<CasinoCategory | "all">("all");
  const games = tab === "all" ? CASINO_GAMES : CASINO_GAMES.filter((g) => g.categories.includes(tab));
  return (
    <>
      <div className="border-b border-ink-300/70 bg-white">
        <div role="tablist" aria-label="Casino categories" className="container-tbt scrollbar-none flex overflow-x-auto">
          {CASINO_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`relative min-h-14 flex-1 shrink-0 px-5 text-[15px] font-semibold uppercase tracking-wide transition-colors ${active ? "text-green-deep" : "text-ink-600 hover:text-ink-900"}`}
              >
                {t.label}
                <span className={`absolute inset-x-0 bottom-0 h-[3px] bg-green-deep ${active ? "" : "hidden"}`} aria-hidden />
              </button>
            );
          })}
        </div>
      </div>
      <div className="container-tbt py-8">
        <p className="mb-4 text-sm text-ink-600" aria-live="polite">
          {games.length} games
        </p>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {games.map((g) => (
            <CasinoTile key={g.slug} game={g} />
          ))}
        </ul>
      </div>
    </>
  );
}
