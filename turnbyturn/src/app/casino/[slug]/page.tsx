import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import { SlotMachine } from "@/components/casino/SlotMachine";
import { CasinoTile } from "@/components/casino/CasinoLobby";
import { CASINO_GAMES, getCasinoGame } from "@/lib/casino";

export function generateStaticParams() {
  return CASINO_GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/casino/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = getCasinoGame(slug);
  return { title: game ? `${game.name} · Casino` : "Casino" };
}

export default async function CasinoGamePage({ params }: PageProps<"/casino/[slug]">) {
  const { slug } = await params;
  const game = getCasinoGame(slug);
  if (!game) notFound();
  const more = CASINO_GAMES.filter((g) => g.slug !== game.slug && g.categories.some((c) => game.categories.includes(c))).slice(0, 5);

  return (
    <>
      <div className="bg-ink-900 text-white">
        <div className="container-tbt flex min-h-14 items-center gap-3">
          <Link href="/casino" className="grid size-11 place-items-center rounded-full hover:bg-white/10" aria-label="Back to casino">
            <ArrowLeft weight="bold" className="size-5" aria-hidden />
          </Link>
          <h1 className="font-display text-xl font-bold">{game.name}</h1>
          <span className="ml-auto text-sm text-white/80">{game.provider}</span>
        </div>
      </div>
      <section className="bg-paper py-8">
        <div className="container-tbt">
          <SlotMachine slug={game.slug} />
        </div>
      </section>
      <section className="container-tbt pb-14">
        <h2 className="mb-5 text-2xl">More games like this</h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {more.map((g) => (
            <CasinoTile key={g.slug} game={g} />
          ))}
        </ul>
      </section>
    </>
  );
}
