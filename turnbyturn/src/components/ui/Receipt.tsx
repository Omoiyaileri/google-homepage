import type { ReactNode } from "react";
import { hashString } from "@/lib/rng";

/** Decorative barcode generated from a string (not machine-readable). */
export function Barcode({ value, className = "" }: { value: string; className?: string }) {
  const bars: Array<{ x: number; w: number }> = [];
  let x = 0;
  let h = hashString(value);
  for (let i = 0; i < 38; i++) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
    const w = 1 + (h % 3);
    if (i % 2 === 0) bars.push({ x, w });
    x += w + 1;
  }
  return (
    <svg viewBox={`0 0 ${x} 30`} className={className} aria-hidden focusable="false" preserveAspectRatio="none">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={30} fill="currentColor" />
      ))}
    </svg>
  );
}

export function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span>{label}</span>
      <span className="min-w-4 flex-1 overflow-hidden text-ink-400" aria-hidden>
        ..........................................
      </span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export function ReceiptDivider() {
  return <div className="my-2 border-t-2 border-dashed border-ink-300" aria-hidden />;
}

/**
 * The TBT receipt: the brand's proof that every play is recorded.
 * DRAW ID ...... VERIFIED / RECEIPT ...... ISSUED / PAYOUT ...... TRACEABLE
 */
export function Receipt({
  drawLabel,
  ticketId,
  children,
  footer = "NA YOUR TURN",
  className = "",
  tilt,
  code,
}: {
  drawLabel: string;
  ticketId: string;
  children?: ReactNode;
  footer?: string;
  className?: string;
  tilt?: boolean;
  /** Replaces the decorative barcode, e.g. with a scannable QR code. */
  code?: ReactNode;
}) {
  return (
    <div className={`receipt-edge bg-white px-5 py-6 font-mono text-[13px] leading-relaxed text-ink-900 shadow-lift ${tilt ? "-rotate-3" : ""} ${className}`}>
      <p className="text-center text-base font-semibold tracking-[0.18em]">TURN BY TURN</p>
      <p className="text-center">DRAW #{drawLabel}</p>
      <p className="text-center">TICKET #{ticketId}</p>
      <ReceiptDivider />
      {children}
      {children && <ReceiptDivider />}
      <ReceiptRow label="DRAW ID" value="VERIFIED" />
      <ReceiptRow label="RECEIPT" value="ISSUED" />
      <ReceiptRow label="PAYOUT" value="TRACEABLE" />
      <ReceiptDivider />
      <p className="text-center font-display text-xl font-bold tracking-wide">{footer}</p>
      <div className="mt-2 flex items-center justify-center gap-3">
        <Barcode value={`${drawLabel}-${ticketId}`} className={`h-8 text-ink-900 ${code ? "w-28" : "w-40"}`} />
        {code}
      </div>
    </div>
  );
}
