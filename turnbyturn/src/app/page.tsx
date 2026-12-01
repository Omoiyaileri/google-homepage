import { BannerCarousel } from "@/components/home/BannerCarousel";
import { FeaturedDrawCard, LiveDrawPanel, NpflBanner, PlayAnywhere, ProofBlock, ResultCard, SectionTitle } from "@/components/home/HomeBlocks";
import { CasinoTile } from "@/components/casino/CasinoLobby";
import { JackpotReel } from "@/components/casino/JackpotReel";
import { CASINO_GAMES } from "@/lib/casino";
import { FEATURED_GAMES, getGame, RESULT_GAMES } from "@/lib/games";

export default function HomePage() {
  return (
    <>
      <BannerCarousel />

      <section aria-labelledby="lottery-games" className="container-tbt pt-10">
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SectionTitle title="Lottery Games" href="/lottery" id="lottery-games" />
            <div className="grid gap-4 sm:grid-cols-2">
              {FEATURED_GAMES.map((slug) => (
                <FeaturedDrawCard key={slug} slug={slug} />
              ))}
              <FeaturedDrawCard slug="daily-turn" />
              <FeaturedDrawCard slug="lucky-90" />
            </div>
          </div>
          <div className="lg:pt-[3.75rem]">
            <LiveDrawPanel slug="turbo-turn" />
          </div>
        </div>
      </section>

      <section aria-labelledby="casino-games" className="container-tbt pt-10">
        <SectionTitle title="Casino Games" href="/casino" id="casino-games" />
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CASINO_GAMES.slice(0, 6).map((g) => (
            <CasinoTile key={g.slug} game={g} showDemoLink={false} />
          ))}
        </ul>
      </section>

      <JackpotReel />

      <section className="container-tbt">
        <NpflBanner />
      </section>

      <PlayAnywhere />

      <section aria-labelledby="results-heading" className="container-tbt pb-12">
        <h2 id="results-heading" className="mb-4 font-display text-2xl font-bold">
          Results
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {RESULT_GAMES.map((slug) => (
            <ResultCard key={slug} game={getGame(slug)!} />
          ))}
        </div>
      </section>

      <ProofBlock />
    </>
  );
}
