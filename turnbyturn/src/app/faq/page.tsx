import type { Metadata } from "next";
import Link from "next/link";
import { CaretDown, Headset } from "@phosphor-icons/react/ssr";
import { PageHero } from "@/components/layout/PageHero";
import { DEPOSIT_RANGE, REFERRAL_REWARD, WELCOME_BONUS, WITHDRAW_RANGE } from "@/lib/demo/engine";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "FAQ" };

const sections: Array<{ title: string; items: Array<{ q: string; a: string }> }> = [
  {
    title: "Your account",
    items: [
      { q: "Who can play?", a: "Anyone aged 18 or over who lives in Nigeria. We check your age when you register and may ask for ID before paying out." },
      { q: "How do I create an account?", a: "Tap Register, enter your details and confirm your mobile number with the 6-digit code we text you. It takes about a minute." },
      { q: "I forgot my password. What do I do?", a: "Tap Log in, then 'Forgot password?'. We'll text a code to your mobile number so you can set a new one." },
      { q: "Can I change my mobile number or date of birth?", a: "Contact support. We'll verify your identity before making the change." },
    ],
  },
  {
    title: "Deposits & withdrawals",
    items: [
      { q: "How do I deposit?", a: `Go to My wallet, choose an amount between ${naira(DEPOSIT_RANGE.min)} and ${naira(DEPOSIT_RANGE.max)} and pay by debit card, bank transfer or USSD.` },
      { q: "How do I withdraw?", a: `Go to My wallet, choose Withdraw, and enter your bank details. The minimum withdrawal is ${naira(WITHDRAW_RANGE.min)}. You can withdraw your cash balance; locked bonus money can't be withdrawn.` },
      { q: "How long do withdrawals take?", a: "Most withdrawals are paid the same day. You'll get an inbox message when the money is sent." },
      { q: "Can I limit how much I deposit?", a: "Yes. Set a daily deposit limit in Play limits. You can also take a break of 24 hours, 7 days or 30 days." },
    ],
  },
  {
    title: "Tickets & draws",
    items: [
      { q: "When do draws happen?", a: "Each game has its own schedule. Turn 5 Jackpot draws on Wednesday and Saturday at 20:00, Daily Turn every day at 21:00, Lucky 90 at 13:00 and 19:00, and Quick Turn every 5 minutes. All times are WAT." },
      { q: "When do ticket sales close?", a: "A few minutes before each draw (15 seconds for Quick Turn). Tickets bought after that go into the next draw." },
      { q: "How do I know my ticket is in the draw?", a: "Every ticket has a ticket number and a draw ID. You'll see both on your receipt and in My Tickets." },
      { q: "How do I get paid if I win?", a: "Winnings are added to your cash balance automatically when the draw is settled, and we send you an inbox message." },
      { q: "Can I cancel a ticket?", a: "No. Once a ticket is bought it can't be cancelled, so check your numbers before you buy." },
    ],
  },
  {
    title: "Bonuses",
    items: [
      { q: "How does the welcome bonus work?", a: `Your first deposit of ${naira(WELCOME_BONUS.minDeposit)} or more is matched 100%, up to ${naira(WELCOME_BONUS.cap)}. Buy tickets worth ${WELCOME_BONUS.wagerX}× the bonus within ${WELCOME_BONUS.days} days and it moves to your cash balance.` },
      { q: "How does refer a friend work?", a: `Share your code. When a friend registers with it and makes a first deposit, you get ${naira(REFERRAL_REWARD)}.` },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHero title="Frequently asked questions" sub="Quick answers to common questions." crumbs={[{ href: "/faq", label: "FAQ" }]} />
      <div className="container-tbt grid gap-10 py-12 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="FAQ sections" className="hidden lg:block">
          <ul className="sticky top-28 space-y-1">
            {sections.map((s) => (
              <li key={s.title}>
                <a href={`#${s.title.replace(/\W+/g, "-").toLowerCase()}`} className="block rounded-lg px-3 py-2 font-semibold text-ink-700 hover:bg-white hover:text-ink-900">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-10">
          {sections.map((s) => (
            <section key={s.title} id={s.title.replace(/\W+/g, "-").toLowerCase()} className="scroll-mt-28">
              <h2 className="text-2xl sm:text-3xl">{s.title}</h2>
              <div className="mt-4 divide-y divide-ink-300/60 overflow-hidden rounded-2xl bg-white shadow-card">
                {s.items.map((it) => (
                  <details key={it.q} className="group">
                    <summary className="flex min-h-14 list-none items-center justify-between gap-4 px-5 py-3 font-semibold hover:bg-paper [&::-webkit-details-marker]:hidden">
                      {it.q}
                      <CaretDown weight="bold" className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <p className="px-5 pb-5 text-ink-700">{it.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <aside className="flex flex-wrap items-center gap-4 rounded-2xl border-l-4 border-green-deep bg-white p-6 shadow-card">
            <Headset weight="fill" className="size-9 text-green-deep" aria-hidden />
            <div className="flex-1">
              <p className="font-display text-xl font-bold">Still have a question?</p>
              <p className="text-ink-700">
                Email{" "}
                <a href="mailto:support@turnbyturn.fun" className="font-semibold text-green-deep underline underline-offset-2">
                  support@turnbyturn.fun
                </a>{" "}
                or read{" "}
                <Link href="/how-to-play" className="font-semibold text-green-deep underline underline-offset-2">
                  how to play
                </Link>
                .
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
