import type { Metadata } from "next";
import { ChartBar, Lightning, ListChecks, Receipt, SoccerBall, Users } from "@phosphor-icons/react/ssr";
import { PageHero } from "@/components/layout/PageHero";
import { NpflWaitlist } from "@/components/content/NpflWaitlist";
import { SPORTSBOOK_URL } from "@/lib/integrations";

export const metadata: Metadata = { title: "NPFL betting" };

const features = [
  { Icon: SoccerBall, title: "Every NPFL fixture", body: "Bet on matches across the Nigeria Premier Football League season." },
  { Icon: ListChecks, title: "Familiar markets", body: "Match result, double chance, total goals, both teams to score and more." },
  { Icon: Receipt, title: "A receipt for every bet", body: "Same as our lottery: every bet gets an ID, and every payout is traceable." },
  { Icon: Lightning, title: "One wallet", body: "Use the same Turn By Turn balance for lottery tickets and football bets." },
  { Icon: ChartBar, title: "Clear odds", body: "Odds and potential returns shown up front, before you confirm." },
  { Icon: Users, title: "Play responsibly", body: "Your deposit limits and breaks apply to sports betting too." },
];

export default function NpflPage() {
  if (SPORTSBOOK_URL) {
    return (
      <>
        <PageHero title="NPFL betting" crumbs={[{ href: "/npfl", label: "NPFL betting" }]} />
        <div className="container-tbt py-6">
          <iframe src={SPORTSBOOK_URL} title="NPFL sportsbook" className="h-[80vh] w-full rounded-2xl border-0 bg-white shadow-card" allow="clipboard-write" />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero
        title={<>NPFL betting is coming.</>}
        sub="Back your club in the Nigeria Premier Football League. Same odds for everybody, a receipt for every bet. Join the waitlist and be first in."
        crumbs={[{ href: "/npfl", label: "NPFL betting" }]}
      >
        <div className="mt-8 max-w-xl">
          <NpflWaitlist />
        </div>
      </PageHero>

      <section className="container-tbt py-14">
        <h2 className="text-3xl sm:text-4xl">What to expect</h2>
        <p className="mt-2 max-w-2xl text-ink-700">Planned for launch. Markets and features may change before go-live.</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ Icon, title, body }) => (
            <li key={title} className="rounded-2xl bg-white p-6 shadow-card">
              <span className="grid size-12 place-items-center rounded-xl bg-green-wash/50 text-willow">
                <Icon weight="fill" className="size-7" aria-hidden />
              </span>
              <h3 className="mt-4 text-xl">{title}</h3>
              <p className="mt-2 text-ink-700">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-tbt pb-16">
        <div className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">Preview · sample layout, not live</p>
          <div className="mt-4 grid gap-3">
            {["Matchday fixture", "Matchday fixture"].map((label, i) => (
              <div key={i} className="grid items-center gap-3 rounded-xl border-2 border-ink-300/70 p-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-sm text-ink-600">{label} · kick-off TBC</p>
                  <p className="font-display text-lg font-bold">Home club vs Away club</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {["1", "X", "2"].map((k) => (
                    <span key={k} className="min-w-16 rounded-lg bg-paper px-3 py-2 ring-1 ring-inset ring-ink-300">
                      <span className="block text-xs text-ink-600">{k}</span>
                      <span className="font-mono font-semibold">—</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
