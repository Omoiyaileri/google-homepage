"use client";

import Link from "next/link";
import { MagnifyingGlass, ShieldCheck, WhatsappLogo } from "@phosphor-icons/react";
import type { Ticket } from "@/lib/demo/types";
import { drawId, drawTime, getGame, topPrizeOdds } from "@/lib/games";
import { fmtDateTime, naira, pad } from "@/lib/format";
import { Receipt, ReceiptRow } from "@/components/ui/Receipt";
import { QrCode } from "@/components/ui/QrCode";

export function verifyPath(t: Ticket) {
  return `/verify?id=${encodeURIComponent(t.id)}`;
}

/**
 * Proof cues on every play (positioning deck): receipt ID + timestamp, draw ID + archive link (QR),
 * odds and payout status, and a responsible-play note with no pressure.
 */
export function TicketReceipt({ t, showActions = true }: { t: Ticket; showActions?: boolean }) {
  const game = getGame(t.gameSlug)!;
  const status =
    t.status === "pending" ? "AWAITING DRAW" : t.status === "won" ? `WON ${naira(t.winnings ?? 0)}` : "NO WIN";
  const payout = t.status === "won" ? `PAID ${t.settledAt ? fmtDateTime(t.settledAt).replace(" WAT", "").slice(-5) : ""}` : t.status === "lost" ? "NONE DUE" : "AFTER DRAW";
  const shareText = `My Turn By Turn ticket #${t.id} (${game.name}, draw ${drawId(game, t.drawNo)}). Verify it yourself: ${typeof window === "undefined" ? "" : new URL(verifyPath(t), window.location.origin).toString()}`;

  return (
    <div>
      <div className="mx-auto max-w-xs">
        <Receipt
          drawLabel={drawId(game, t.drawNo)}
          ticketId={t.id}
          footer={t.status === "won" ? "WE RISE" : "NA YOUR TURN"}
          code={<QrCode path={verifyPath(t)} size={64} label={`QR code to verify ticket ${t.id}`} />}
        >
          <ReceiptRow label="GAME" value={game.name.toUpperCase()} />
          <ReceiptRow label="PLACED" value={fmtDateTime(t.placedAt).replace(" WAT", "")} />
          <ReceiptRow label="DRAW AT" value={fmtDateTime(drawTime(game, t.drawNo)).replace(" WAT", "")} />
          {t.lines.map((l, i) => (
            <div key={i} className="mt-1">
              <p className="text-ink-600">
                LINE {i + 1} · ODDS {topPrizeOdds(game, l.numbers.length).toUpperCase()}
              </p>
              <p className="font-semibold">
                {l.numbers.map((x) => pad(x)).join(" ")}
                {l.bonus != null ? ` + ${pad(l.bonus)}` : ""}
                <span className="float-right">{naira(l.stake)}</span>
              </p>
            </div>
          ))}
          <ReceiptRow label="TOTAL" value={naira(t.total)} />
          <ReceiptRow label="STATUS" value={status} />
          <ReceiptRow label="PAYOUT" value={payout} />
        </Receipt>
      </div>
      {showActions && (
        <>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Link href={verifyPath(t)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-night px-5 font-semibold text-white hover:bg-night-2">
              <MagnifyingGlass weight="bold" className="size-4" aria-hidden /> Verify ticket
            </Link>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-ink-900 px-5 font-semibold hover:bg-ink-900 hover:text-white"
            >
              <WhatsappLogo weight="fill" className="size-5" aria-hidden /> Share
            </a>
          </div>
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-paper px-3 py-2.5 text-sm text-ink-700">
            <ShieldCheck weight="fill" className="mt-0.5 size-4 shrink-0 text-green-deep" aria-hidden />
            <span>
              Play within your limits.{" "}
              <Link href="/account/limits" className="font-semibold text-green-deep underline underline-offset-2">
                Set a daily limit
              </Link>
            </span>
          </p>
        </>
      )}
    </div>
  );
}
