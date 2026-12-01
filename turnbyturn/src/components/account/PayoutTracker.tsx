"use client";

import { Check } from "@phosphor-icons/react";
import type { Tx } from "@/lib/demo/types";
import { WITHDRAW_PROCESSING_MS } from "@/lib/demo/engine";
import { useNow } from "@/lib/hooks";
import { fmtDateTime, naira } from "@/lib/format";

export type PayoutStage = "processing" | "approved" | "paid";

/** Withdrawal stage from its timestamps. Approval lands halfway through processing in the demo. */
export function payoutStage(tx: Tx, now: number): PayoutStage {
  if (tx.status === "completed") return "paid";
  if (now >= tx.at + WITHDRAW_PROCESSING_MS / 2) return "approved";
  return "processing";
}

const LABEL: Record<PayoutStage, string> = { processing: "Processing", approved: "Approved", paid: "Paid" };

export function PayoutStageBadge({ tx }: { tx: Tx }) {
  const now = useNow(5000);
  const stage = now == null ? "processing" : payoutStage(tx, now);
  const cls = stage === "paid" ? "bg-green-deep text-white" : stage === "approved" ? "bg-ocean text-white" : "bg-pending-bg text-pending";
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${cls}`}>Payout: {LABEL[stage]}</span>;
}

/** "Processing → Approved → Paid" with a timestamp on each step (positioning: payout proof). */
export function PayoutTracker({ tx }: { tx: Tx }) {
  const now = useNow(5000);
  const stage = now == null ? "processing" : payoutStage(tx, now);
  const order: PayoutStage[] = ["processing", "approved", "paid"];
  const reached = order.indexOf(stage);
  const times: Record<PayoutStage, number> = {
    processing: tx.at,
    approved: tx.at + WITHDRAW_PROCESSING_MS / 2,
    paid: tx.completesAt ?? tx.at + WITHDRAW_PROCESSING_MS,
  };
  return (
    <div className="rounded-2xl border border-ink-300/70 bg-white p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold">
          Withdrawal {naira(tx.amount)} <span className="font-mono text-sm font-normal text-ink-600">· {tx.ref}</span>
        </p>
        <p className="text-sm text-ink-600">{tx.note.replace("Withdrawal to ", "To ")}</p>
      </div>
      <ol className="mt-4 grid grid-cols-3 gap-2" aria-label="Payout status">
        {order.map((s, i) => {
          const done = i <= reached;
          return (
            <li key={s} className="relative">
              <span className={`absolute left-0 right-0 top-3 -z-0 h-1 rounded-full ${i < reached ? "bg-green-core" : "bg-ink-300/70"} ${i === order.length - 1 ? "hidden" : ""}`} aria-hidden />
              <span className={`relative grid size-7 place-items-center rounded-full ${done ? "bg-green-core text-white" : "bg-white text-ink-400 ring-2 ring-ink-300"}`}>
                {done ? <Check weight="bold" className="size-4" aria-hidden /> : <span className="text-xs font-bold">{i + 1}</span>}
              </span>
              <p className={`mt-1.5 text-sm font-semibold ${done ? "text-ink-900" : "text-ink-600"}`}>
                {LABEL[s]}
                {i === reached && stage !== "paid" && <span className="sr-only"> (current)</span>}
              </p>
              <p className="text-xs text-ink-600">{done ? fmtDateTime(times[s]) : `Expected ${fmtDateTime(times[s])}`}</p>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs text-ink-600">Paid within 24 hours of approval. Demo: about 2 minutes end to end.</p>
    </div>
  );
}
