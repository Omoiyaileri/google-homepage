import type { Metadata } from "next";
import Link from "next/link";
import { LotteryTile } from "@/components/lottery/LotteryTile";
import { GAMES } from "@/lib/games";

export const metadata: Metadata = { title: "Lottery games" };

export default function LotteryLobbyPage() {
  return (
    <section className="bg-paper py-10">
      <div className="mx-auto max-w-5xl px-4">
        <h1 className="sr-only">Lottery games</h1>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {GAMES.map((g) => (
            <LotteryTile key={g.slug} game={g} />
          ))}
        </ul>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link href="/results" className="inline-flex min-h-11 w-64 items-center justify-center rounded-md bg-green-deep px-5 font-semibold text-white shadow-[0_3px_0_#003322] hover:bg-willow">
            View Results
          </Link>
          <Link href="/account/tickets" className="inline-flex min-h-11 w-64 items-center justify-center rounded-md bg-green-deep px-5 font-semibold text-white shadow-[0_3px_0_#003322] hover:bg-willow">
            View My Lottery Ticket
          </Link>
        </div>

        <div className="mt-10 text-sm text-ink-700">
          <p className="font-semibold italic">Note:</p>
          <p className="mt-1">We take the following actions in the case of network issues or interruptions during a sale or a win:</p>
          <ul className="mt-1 space-y-0.5">
            <li>- If money has been deducted and the ticket was not placed, the stake is refunded automatically.</li>
            <li>- Winnings are processed automatically if a game is interrupted, within 24 hours.</li>
            <li>- If your game is interrupted mid-play, the winning amount is added to your balance.</li>
            <li>- Every ticket keeps its draw ID and receipt in My Tickets.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
