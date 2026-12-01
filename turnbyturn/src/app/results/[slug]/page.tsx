import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { ResultsTabs } from "@/components/lottery/ResultsTabs";
import { DrawHistory } from "@/components/lottery/DrawHistory";
import { ButtonLink } from "@/components/ui/Button";
import { GAMES, getGame } from "@/lib/games";

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/results/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  return { title: game ? `${game.name} results` : "Results" };
}

export default async function GameResultsPage({ params }: PageProps<"/results/[slug]">) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  return (
    <>
      <PageHero
        title={`${game.name} results`}
        sub={`${game.schedule.label}. ${game.drawn} numbers drawn from 1–${game.pool}${game.bonus ? `, plus a ${game.bonus.name} from 1–${game.bonus.pool}` : ""}.`}
        crumbs={[
          { href: "/results", label: "Results" },
          { href: `/results/${game.slug}`, label: game.name },
        ]}
        patternId={`results-${game.slug}`}
      >
        <div className="mt-6">
          <ButtonLink href={`/lottery/${game.slug}`} variant="accent">
            Play {game.name}
          </ButtonLink>
        </div>
      </PageHero>
      <ResultsTabs />
      <section className="container-tbt py-10">
        <DrawHistory slug={game.slug} pageSize={10} />
      </section>
    </>
  );
}
