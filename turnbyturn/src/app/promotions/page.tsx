import type { Metadata } from "next";
import { CaretDown, Gift, HandCoins, SoccerBall } from "@phosphor-icons/react/ssr";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { DotClover, RingPattern } from "@/components/brand/Patterns";
import { REFERRAL_REWARD, WELCOME_BONUS } from "@/lib/demo/engine";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "Promotions" };

const promos = [
  {
    id: "welcome",
    Icon: Gift,
    tone: "bg-[linear-gradient(120deg,#be185d,#c2410c)]",
    title: "Double your first deposit",
    lede: `100% bonus up to ${naira(WELCOME_BONUS.cap)} when you deposit ${naira(WELCOME_BONUS.minDeposit)} or more.`,
    cta: { href: "/account/wallet", label: "Deposit now" },
    terms: [
      "Open to new Turn By Turn players aged 18 and over. One welcome bonus per person, household, device and payment method.",
      `Your first deposit must be ${naira(WELCOME_BONUS.minDeposit)} or more. We add a bonus equal to 100% of it, up to ${naira(WELCOME_BONUS.cap)}.`,
      `Bonus funds are locked until you buy lottery tickets worth ${WELCOME_BONUS.wagerX} times the bonus amount. Then the bonus moves to your cash balance.`,
      `The play-through must be completed within ${WELCOME_BONUS.days} days of the deposit, or the bonus expires.`,
      "We may withhold or remove bonuses where we find abuse, duplicate accounts or breaches of our terms.",
    ],
  },
  {
    id: "refer",
    Icon: HandCoins,
    tone: "bg-[linear-gradient(120deg,#b45309,#7c2d12)]",
    title: "Refer a friend",
    lede: `Get ${naira(REFERRAL_REWARD)} for every friend who joins with your code and makes a first deposit.`,
    cta: { href: "/account/refer", label: "Get your code" },
    terms: [
      "Your friend must be a new player, aged 18 or over, and enter your referral code when they register.",
      `When your friend makes a first deposit of ${naira(WELCOME_BONUS.minDeposit)} or more, ${naira(REFERRAL_REWARD)} is added to your cash balance.`,
      "Referring yourself or creating extra accounts isn't allowed and will cancel rewards.",
      "We may change or end this promotion with notice on this page.",
    ],
  },
  {
    id: "npfl",
    Icon: SoccerBall,
    tone: "bg-[linear-gradient(120deg,#1f1b18,#9f1239)]",
    title: "NPFL launch offer",
    lede: "NPFL betting is coming. Join the waitlist to hear about the launch offer first.",
    cta: { href: "/npfl", label: "Join the waitlist" },
    terms: ["Details will be published here before launch."],
  },
];

export default function PromotionsPage() {
  return (
    <>
      <PageHero title="Promotions" sub="Fair offers with clear terms. 18+ only." crumbs={[{ href: "/promotions", label: "Promotions" }]} />
      <section className="container-tbt space-y-6 py-12">
        {promos.map(({ id, Icon, tone, title, lede, cta, terms }, i) => (
          <article key={id} id={id} className="scroll-mt-28 overflow-hidden rounded-2xl bg-white shadow-card">
            <div className={`relative isolate grid gap-6 p-6 text-white sm:p-10 md:grid-cols-[1fr_auto] md:items-center ${tone}`}>
              {i % 2 === 0 ? (
                <DotClover className="absolute -right-10 top-0 -z-10 h-full w-[28rem] text-sun/25" cols={30} rows={18} />
              ) : (
                <RingPattern id={`promo-${id}`} className="absolute inset-0 -z-10 text-green-core" opacity={0.18} />
              )}
              <div>
                <Icon weight="fill" className="size-10 text-sun" aria-hidden />
                <h2 className="mt-4 text-3xl sm:text-4xl">{title}</h2>
                <p className="mt-2 max-w-xl text-lg text-white/90">{lede}</p>
              </div>
              <ButtonLink href={cta.href} variant="accent" size="lg">
                {cta.label}
              </ButtonLink>
            </div>
            <details className="group">
              <summary className="flex min-h-14 list-none items-center justify-between px-6 font-semibold hover:bg-paper sm:px-10 [&::-webkit-details-marker]:hidden">
                Terms &amp; conditions
                <CaretDown weight="bold" className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <ol className="list-decimal space-y-2 px-6 pb-6 pl-11 text-ink-700 sm:px-10 sm:pl-15">
                {terms.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
            </details>
          </article>
        ))}
      </section>
    </>
  );
}
