import type { Metadata } from "next";
import { Info } from "@phosphor-icons/react/ssr";
import { PageHero } from "@/components/layout/PageHero";
import { DrawCard } from "@/components/lottery/DrawCard";
import { QuickTurnLive } from "@/components/home/HomeSections";
import { ButtonLink } from "@/components/ui/Button";
import { GAMES } from "@/lib/games";

export const metadata: Metadata = { title: "Lottery games" };

export default function LotteryLobbyPage() {
  return (
    <>
      <PageHero title="Lottery" sub="Pick a game, pick your numbers, get your receipt. Same odds for everybody." crumbs={[{ href: "/lottery", label: "Lottery" }]}>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/results" variant="accent">
            View results
          </ButtonLink>
          <ButtonLink href="/account/tickets" variant="outline-light">
            My tickets
          </ButtonLink>
        </div>
      </PageHero>

      <section className="container-tbt py-12">
        <h2 className="sr-only">All games</h2>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {GAMES.map((g) => (
            <DrawCard key={g.slug} game={g} />
          ))}
        </div>
        <div className="mt-8">
          <QuickTurnLive />
        </div>

        <aside className="mt-10 rounded-2xl border-l-4 border-green-deep bg-white p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-xl">
            <Info weight="fill" className="size-6 text-green-deep" aria-hidden /> Good to know
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink-700">
            <li>Every ticket is tied to one draw. You&apos;ll find its ticket number and draw ID in My Tickets.</li>
            <li>Sales close a few minutes before each draw. Tickets bought after that go into the next draw.</li>
            <li>Results are settled automatically when the draw closes. Winnings go straight to your cash balance.</li>
            <li>If a connection problem interrupts a purchase and you&apos;re charged without a ticket, the stake is refunded automatically.</li>
          </ul>
        </aside>
      </section>
    </>
  );
}
