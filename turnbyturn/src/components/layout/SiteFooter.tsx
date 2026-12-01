import Link from "next/link";
import { CaretRight, EnvelopeSimple, FacebookLogo, InstagramLogo, ShieldCheck, XLogo } from "@phosphor-icons/react/ssr";
import { Logo } from "@/components/brand/Logo";
import { GAMES } from "@/lib/games";

const columns = [
  { title: "Lottery games", links: [...GAMES.slice(0, 4).map((g) => ({ href: `/lottery/${g.slug}`, label: g.name })), { href: "/lottery", label: "More games" }, { href: "/casino", label: "Casino" }] },
  { title: "Results", links: [...GAMES.slice(0, 4).map((g) => ({ href: `/results/${g.slug}`, label: `${g.name} results` })), { href: "/results", label: "More results" }] },
  {
    title: "Help",
    links: [
      { href: "/how-to-play", label: "How to play" },
      { href: "/verify", label: "Verify a ticket" },
      { href: "/impact", label: "Where the money went" },
      { href: "/faq", label: "FAQ" },
      { href: "/promotions", label: "Promotions" },
      { href: "/npfl", label: "NPFL betting (soon)" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/responsible-gaming", label: "Responsible gaming" },
      { href: "/terms", label: "Terms & conditions" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/cookies", label: "Cookie policy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-pop-gradient text-white">
      <div className="pop-stripe h-1.5" aria-hidden />
      <div className="container-tbt grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.2fr)] lg:py-16">
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-display text-lg font-bold">{col.title}</h2>
            <ul className="mt-4 space-y-0.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="group flex min-h-10 items-center gap-2 border-b border-white/10 text-[15px] text-white/85 hover:text-white">
                    <CaretRight weight="bold" className="size-3.5 text-sun transition-transform group-hover:translate-x-0.5" aria-hidden />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="md:col-span-2 lg:col-span-1">
          <h2 className="font-display text-lg font-bold">Need help?</h2>
          <a href="mailto:support@turnbyturn.fun" className="mt-4 inline-flex min-h-10 items-center gap-2 text-[15px] text-white hover:underline">
            <EnvelopeSimple weight="fill" className="size-5 text-sun" aria-hidden />
            support@turnbyturn.fun
          </a>
          <p className="mt-1 text-sm text-white/80">Support phone and live chat: details to be confirmed.</p>
          <div className="mt-5 flex items-center gap-2">
            {[
              { Icon: FacebookLogo, label: "Facebook" },
              { Icon: XLogo, label: "X" },
              { Icon: InstagramLogo, label: "Instagram" },
            ].map(({ Icon, label }) => (
              <span key={label} className="grid size-11 place-items-center rounded-full bg-white/10" title={`${label}: @Turnbyturngames (link to be added)`}>
                <Icon weight="fill" className="size-5" aria-hidden />
                <span className="sr-only">{label}: @Turnbyturngames</span>
              </span>
            ))}
            <span className="ml-1 text-sm text-white/85">@Turnbyturngames</span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 px-3 py-1.5 text-sm font-semibold">
              <span className="grid size-7 place-items-center rounded-full border-2 border-white text-[11px] font-bold">18+</span>
              Play responsibly
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 px-3 py-1.5 text-sm font-semibold">
              <ShieldCheck weight="fill" className="size-5 text-sun" aria-hidden />
              Secure connection
            </span>
          </div>
        </div>
      </div>

      <div className="bg-brand-pop border-t border-white/15">
        <div className="container-tbt flex flex-col items-center gap-4 py-10 text-center text-sm text-white/85">
          <Logo version="reversed" width={220} />
          <p className="font-display text-2xl font-bold">We Rise.</p>
          <p className="max-w-3xl">
            Turn By Turn is for people aged 18 and over. Gambling can be addictive: set limits, play for fun and only stake what you can afford to lose.
          </p>
          <p className="max-w-3xl">
            All times are West Africa Time (WAT). All amounts are in Nigerian naira (₦). [Operator legal name] is licensed and regulated by [regulator name] under
            licence no. [licence number]. Registered office: [address].
          </p>
          <p className="max-w-3xl">
            Need to talk about your gambling? Visit our{" "}
            <Link href="/responsible-gaming" className="font-semibold text-white underline underline-offset-2">
              responsible gaming
            </Link>{" "}
            page for tools and free, confidential support.
          </p>
          <p>© Turn By Turn. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
