import { HeroCarousel } from "@/components/home/HeroCarousel";
import { HowItWorks, JackpotBand, LatestResults, PromoCards, QuickTurnLive, SectionHeading } from "@/components/home/HomeSections";
import { DrawCard } from "@/components/lottery/DrawCard";
import { Receipt, ReceiptRow } from "@/components/ui/Receipt";
import { ButtonLink } from "@/components/ui/Button";
import { GAMES } from "@/lib/games";

export default function HomePage() {
  return (
    <>
      <HeroCarousel />

      <section className="container-tbt py-14 sm:py-16" aria-labelledby="games-heading">
        <div id="games-heading">
          <SectionHeading title="Lottery games" sub="Four draw games, one wallet. Pick a game and play your turn." action={{ href: "/lottery", label: "View all" }} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {GAMES.map((g) => (
            <DrawCard key={g.slug} game={g} />
          ))}
        </div>
        <div className="mt-8">
          <QuickTurnLive />
        </div>
      </section>

      <JackpotBand />
      <HowItWorks />
      <PromoCards />
      <LatestResults />

      <section className="container-tbt grid items-center gap-10 py-14 sm:py-20 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="text-3xl sm:text-4xl">One ground. Same odds for everybody.</h2>
          <p className="mt-4 max-w-2xl text-lg text-ink-700">
            Turn By Turn is built on taking turns: in order, one after another, everyone&apos;s turn coming round. Every ticket is recorded with a draw ID and a
            receipt, results are published for every draw, and every payout shows up in your transaction history.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {["Draw ID verified", "Receipt issued", "Payout traceable"].map((t) => (
              <li key={t} className="rounded-xl border-2 border-green-deep/25 bg-white px-4 py-3 font-semibold text-green-deep">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/lottery">Play now</ButtonLink>
            <ButtonLink href="/responsible-gaming" variant="outline">
              Play responsibly
            </ButtonLink>
          </div>
        </div>
        <div className="mx-auto w-full max-w-xs">
          <Receipt drawLabel="TBT-0001-284" ticketId="0047-ZK" tilt>
            <ReceiptRow label="STATUS" value="RECORDED" />
          </Receipt>
        </div>
      </section>
    </>
  );
}
