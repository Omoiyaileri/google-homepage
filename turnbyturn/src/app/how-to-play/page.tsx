import type { Metadata } from "next";
import { CheckCircle, HandCoins, MagnifyingGlass, Receipt, Ticket } from "@phosphor-icons/react/ssr";
import { PageHero } from "@/components/layout/PageHero";
import { RulesPanel } from "@/components/lottery/RulesPanel";
import { ButtonLink } from "@/components/ui/Button";
import { GAMES } from "@/lib/games";

export const metadata: Metadata = { title: "How to play" };

const steps = [
  { Icon: Ticket, title: "Play", body: "Pick a game, choose your numbers or Quick Pick, and set your stake. Odds are shown before you buy." },
  { Icon: Receipt, title: "Receive", body: "Every ticket gets a receipt ID, timestamp, draw ID and odds, saved in My Tickets." },
  { Icon: MagnifyingGlass, title: "Verify", body: "Check your ticket or any draw in the public results archive, or scan the receipt's QR code." },
  { Icon: HandCoins, title: "Withdraw", body: "Wins go to your wallet at once. Withdrawals show Processing, Approved and Paid with times." },
  { Icon: CheckCircle, title: "See impact", body: "Each month we publish where the money went: prizes, jobs, community, taxes, operations." },
];

export default function HowToPlayPage() {
  return (
    <>
      <PageHero title="How to play" sub="Play, receive, verify, withdraw, see impact. Then the rules, prizes and odds for each game." crumbs={[{ href: "/how-to-play", label: "How to play" }]} />
      <section className="container-tbt py-12">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(({ Icon, title, body }, i) => (
            <li key={title} className="rounded-2xl bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-sun/50 text-night">
                  <Icon weight="fill" className="size-6" aria-hidden />
                </span>
                <span className="font-display text-3xl font-bold text-ink-300" aria-hidden>
                  {i + 1}
                </span>
              </div>
              <h2 className="mt-4 text-lg">{title}</h2>
              <p className="mt-1.5 text-ink-700">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      {GAMES.map((g) => (
        <section key={g.slug} id={g.slug} className="container-tbt scroll-mt-28 pb-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl">{g.name}</h2>
              <p className="text-ink-700">{g.tagline}</p>
            </div>
            <ButtonLink href={`/lottery/${g.slug}`}>Play {g.name}</ButtonLink>
          </div>
          <RulesPanel game={g} />
        </section>
      ))}
    </>
  );
}
