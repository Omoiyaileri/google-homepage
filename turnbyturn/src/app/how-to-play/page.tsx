import type { Metadata } from "next";
import { CheckCircle, Receipt, Ticket, UserPlus, Wallet } from "@phosphor-icons/react/ssr";
import { PageHero } from "@/components/layout/PageHero";
import { RulesPanel } from "@/components/lottery/RulesPanel";
import { ButtonLink } from "@/components/ui/Button";
import { GAMES } from "@/lib/games";

export const metadata: Metadata = { title: "How to play" };

const steps = [
  { Icon: UserPlus, title: "Create your account", body: "Register with your mobile number. You must be 18 or older." },
  { Icon: Wallet, title: "Add money", body: "Deposit by card, bank transfer or USSD. Your first deposit gets a 100% bonus." },
  { Icon: Ticket, title: "Pick your numbers", body: "Choose a game, pick numbers or tap Quick pick, and choose your stake." },
  { Icon: Receipt, title: "Keep your receipt", body: "Every ticket gets a ticket number and a draw ID, saved in My Tickets." },
  { Icon: CheckCircle, title: "Check the result", body: "Results publish when the draw closes. Wins land in your wallet automatically." },
];

export default function HowToPlayPage() {
  return (
    <>
      <PageHero title="How to play" sub="Five steps from sign-up to result. Then the rules for each game." crumbs={[{ href: "/how-to-play", label: "How to play" }]} />
      <section className="container-tbt py-12">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(({ Icon, title, body }, i) => (
            <li key={title} className="rounded-2xl bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-green-wash/50 text-willow">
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
