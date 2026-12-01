import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, Buildings, HandCoins, Info, Scales, Trophy } from "@phosphor-icons/react/ssr";
import { PageHero } from "@/components/layout/PageHero";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "Where the money went" };

/** SAMPLE figures for the demo. Replace with the audited monthly report before launch. */
const REPORT = {
  month: "November 2026",
  staked: 412_850_000,
  tickets: 1_284_310,
  players: 96_420,
  rows: [
    { label: "Prizes paid to players", pct: 52, color: "#047857", Icon: Trophy, note: "Paid to winners' wallets, every draw." },
    { label: "Retail agents & jobs", pct: 14, color: "#c2410c", Icon: Briefcase, note: "Commissions for kiosk and street agents." },
    { label: "Good causes & community", pct: 8, color: "#be185d", Icon: HandCoins, note: "Allocated by the community fund panel." },
    { label: "Taxes & regulatory levies", pct: 12, color: "#1d4ed8", Icon: Scales, note: "Paid to the regulator and tax authorities." },
    { label: "Operations", pct: 14, color: "#6d28d9", Icon: Buildings, note: "Platform, payments, support and security." },
  ],
};

export default function ImpactPage() {
  return (
    <>
      <PageHero
        title="Where the money went"
        sub="No mystery money. Every month we show how stakes were shared: prizes, jobs, community, taxes and operations."
        crumbs={[{ href: "/impact", label: "Where it went" }]}
        patternId="hero-impact"
      />
      <section className="container-tbt py-10">
        <p className="mx-auto mb-6 flex max-w-4xl items-start gap-3 rounded-xl bg-pending-bg px-4 py-3 text-sm font-medium text-pending">
          <Info weight="fill" className="mt-0.5 size-5 shrink-0" aria-hidden />
          Sample figures for the demo. Live reports will be published monthly from audited accounts.
        </p>
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-ink-600">Monthly summary</p>
              <h2 className="text-2xl sm:text-3xl">{REPORT.month}</h2>
            </div>
            <dl className="grid grid-cols-3 gap-6 text-right">
              <div>
                <dt className="text-xs text-ink-600">Total staked</dt>
                <dd className="font-mono font-semibold">{naira(REPORT.staked)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-600">Tickets</dt>
                <dd className="font-mono font-semibold">{REPORT.tickets.toLocaleString("en-NG")}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-600">Players</dt>
                <dd className="font-mono font-semibold">{REPORT.players.toLocaleString("en-NG")}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex h-5 overflow-hidden rounded-full" role="img" aria-label={REPORT.rows.map((r) => `${r.label} ${r.pct}%`).join(", ")}>
            {REPORT.rows.map((r) => (
              <span key={r.label} style={{ width: `${r.pct}%`, background: r.color }} />
            ))}
          </div>

          <table className="mt-6 w-full text-left text-sm">
            <caption className="sr-only">Where stakes went in {REPORT.month}</caption>
            <thead className="text-ink-600">
              <tr>
                <th scope="col" className="pb-2 font-semibold">
                  Share
                </th>
                <th scope="col" className="pb-2 text-right font-semibold">
                  %
                </th>
                <th scope="col" className="pb-2 text-right font-semibold">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {REPORT.rows.map(({ label, pct, color, Icon, note }) => (
                <tr key={label} className="border-t border-ink-300/60 align-top">
                  <th scope="row" className="py-3 pr-3 font-normal">
                    <span className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg text-white" style={{ background: color }}>
                        <Icon weight="fill" className="size-4" aria-hidden />
                      </span>
                      <span>
                        <span className="block font-semibold text-ink-900">{label}</span>
                        <span className="text-ink-600">{note}</span>
                      </span>
                    </span>
                  </th>
                  <td className="py-3 text-right font-mono">{pct}%</td>
                  <td className="py-3 text-right font-mono">{naira(Math.round((REPORT.staked * pct) / 100))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mx-auto mt-6 grid max-w-4xl gap-4 sm:grid-cols-2">
          <Link href="/results" className="rounded-2xl bg-white p-5 shadow-card hover:shadow-lift">
            <p className="font-semibold">Check every draw</p>
            <p className="text-sm text-ink-700">The public results archive keeps every draw ID and result. No disappearing history.</p>
          </Link>
          <Link href="/verify" className="rounded-2xl bg-white p-5 shadow-card hover:shadow-lift">
            <p className="font-semibold">Verify your ticket</p>
            <p className="text-sm text-ink-700">Enter the ticket ID from your receipt to see its draw, result and payout status.</p>
          </Link>
        </div>
      </section>
    </>
  );
}
