import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ResultsTabs } from "@/components/lottery/ResultsTabs";
import { ResultCard } from "@/components/home/HomeBlocks";
import { GAMES } from "@/lib/games";

export const metadata: Metadata = { title: "Results" };

export default function ResultsPage() {
  return (
    <>
      <PageHero title="Results" sub="Every draw, published as soon as it closes. Pick a game to see its full history." crumbs={[{ href: "/results", label: "Results" }]} />
      <ResultsTabs />
      <section className="container-tbt py-10">
        <h2 className="sr-only">Latest result for every game</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((g) => (
            <ResultCard key={g.slug} game={g} />
          ))}
        </div>
      </section>
    </>
  );
}
