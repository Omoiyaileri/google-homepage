"use client";

import { useState } from "react";
import { ArrowCounterClockwise, Flask } from "@phosphor-icons/react";
import { resetDemo } from "@/lib/demo/store";
import { useUi } from "@/components/providers/Providers";

/** Makes it obvious that balances, tickets and draws on this build are simulated. */
export function DemoBanner() {
  const { toast } = useUi();
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="bg-ink-900 text-white">
      <div className="container-tbt flex min-h-9 items-center justify-between gap-x-4 gap-y-1 py-1.5 text-[13px] max-sm:flex-wrap">
        <p className="flex items-center gap-2">
          <Flask weight="fill" className="size-4 shrink-0 text-green-wash" aria-hidden />
          <span>
            <strong className="font-semibold">Demo mode.</strong> <span className="hidden sm:inline">Balances, tickets and draws are simulated. No real money is used.</span>
            <span className="sm:hidden">No real money.</span>
          </span>
        </p>
        {confirming ? (
          <span className="flex items-center gap-3">
            <span>Reset all demo data?</span>
            <button
              type="button"
              className="font-semibold text-green-wash underline underline-offset-2 hover:text-white"
              onClick={() => {
                resetDemo();
                setConfirming(false);
                toast({ tone: "success", title: "Demo data reset", body: "The demo account is back to its starting state." });
              }}
            >
              Yes, reset
            </button>
            <button type="button" className="text-white/80 underline underline-offset-2 hover:text-white" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="inline-flex items-center gap-1.5 text-white/85 hover:text-white">
            <ArrowCounterClockwise className="size-3.5" aria-hidden />
            Reset demo
          </button>
        )}
      </div>
    </div>
  );
}
