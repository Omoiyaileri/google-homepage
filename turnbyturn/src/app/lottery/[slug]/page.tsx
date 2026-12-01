import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { TicketBuilder } from "@/components/lottery/TicketBuilder";
import { RulesPanel } from "@/components/lottery/RulesPanel";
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
      <PageHero
        title={game.name}
        sub={game.tagline}
        crumbs={[
          { href: "/lottery", label: "Lottery" },
          { href: `/lottery/${game.slug}`, label: game.name },
        ]}
        patternId={`hero-${game.slug}`}
      />
      <TicketBuilder slug={game.slug} />
      <section className="container-tbt pb-6">
        <h2 className="mb-4 text-3xl">Rules &amp; prizes</h2>
        <RulesPanel game={game} />
      </section>
      <section className="container-tbt py-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-3xl">Recent draws</h2>
          <Link href={`/results/${game.slug}`} className="font-semibold text-green-deep underline underline-offset-2">
            All {game.name} results
          </Link>
        </div>
        <DrawHistory slug={game.slug} pageSize={5} allowDateJump={false} />
      </section>
    </>
  );
}
