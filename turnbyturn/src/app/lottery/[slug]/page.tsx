import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TicketBuilder } from "@/components/lottery/TicketBuilder";
import { DrawHistory } from "@/components/lottery/DrawHistory";
import { GAMES, getGame } from "@/lib/games";

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lottery/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  return { title: game ? `Play ${game.name}` : "Game not found" };
}

export default async function GamePage({ params }: PageProps<"/lottery/[slug]">) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();

  return (
    <>
      <h1 className="sr-only">Play {game.name}</h1>
      <TicketBuilder slug={game.slug} />
      <section className="container-tbt py-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl">Recent draws</h2>
          <Link href={`/results/${game.slug}`} className="font-semibold text-green-deep underline underline-offset-2">
            All {game.name} results
          </Link>
        </div>
        <DrawHistory slug={game.slug} pageSize={5} allowDateJump={false} />
      </section>
    </>
  );
}
