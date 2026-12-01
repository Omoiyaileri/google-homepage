"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PauseCircle, ShieldCheck } from "@phosphor-icons/react";
import { AccountHeader, Card, useAccountUser } from "./AccountShell";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useUi } from "@/components/providers/Providers";
import { ApiError, setDepositLimit, takeBreak } from "@/lib/demo/api";
import { useNow } from "@/lib/hooks";
import { fmtDateTime, naira } from "@/lib/format";

const BREAKS = [
  { days: 1, label: "24 hours" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
];

export function LimitsView() {
  const user = useAccountUser();
  const { toast } = useUi();
  const now = useNow(30_000);
  const [limit, setLimit] = useState(user.limits.dailyDeposit ? String(user.limits.dailyDeposit) : "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmBreak, setConfirmBreak] = useState<number | null>(null);
  const onBreak = user.limits.breakUntil != null && now != null && user.limits.breakUntil > now;

  async function saveLimit(e: FormEvent) {
    e.preventDefault();
    const v = Number(limit);
    if (!Number.isInteger(v) || v < 100) {
      setError("Enter a whole amount of ₦100 or more.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await setDepositLimit(v);
      toast({ tone: "success", title: "Deposit limit set", body: `${naira(v)} per day.` });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your limit.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AccountHeader title="Play limits" sub="Tools to keep play fun. Set them any time." />
      <div className="space-y-6">
        <Card>
          <div className="flex items-start gap-3">
            <ShieldCheck weight="fill" className="mt-1 size-7 shrink-0 text-green-deep" aria-hidden />
            <div className="flex-1">
              <h2 className="text-xl">Daily deposit limit</h2>
              <p className="mt-1 text-ink-700">
                {user.limits.dailyDeposit ? (
                  <>
                    Your limit is <strong>{naira(user.limits.dailyDeposit)}</strong> per day (WAT).
                  </>
                ) : (
                  "No limit set. Choose the most you want to deposit in a day."
                )}
              </p>
              <form onSubmit={saveLimit} noValidate className="mt-4 flex flex-wrap items-end gap-3">
                <div className="w-56">
                  <Field label="Limit per day" error={error}>
                    {(p) => (
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-semibold text-ink-700">₦</span>
                        <Input {...p} inputMode="numeric" value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, ""))} className="pl-9 font-mono" />
                      </div>
                    )}
                  </Field>
                </div>
                <Button type="submit" loading={busy}>
                  Save limit
                </Button>
                {user.limits.dailyDeposit && (
                  <Button
                    variant="ghost"
                    onClick={async () => {
                      await setDepositLimit(null);
                      setLimit("");
                      toast({ tone: "info", title: "Deposit limit removed" });
                    }}
                  >
                    Remove limit
                  </Button>
                )}
              </form>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start gap-3">
            <PauseCircle weight="fill" className="mt-1 size-7 shrink-0 text-green-deep" aria-hidden />
            <div className="flex-1">
              <h2 className="text-xl">Take a break</h2>
              {onBreak ? (
                <p className="mt-1 rounded-xl bg-pending-bg px-4 py-3 font-medium text-pending">
                  Your break runs until {fmtDateTime(user.limits.breakUntil!)}. Deposits and ticket purchases are paused.
                </p>
              ) : (
                <>
                  <p className="mt-1 text-ink-700">Pause deposits and ticket purchases. A break can&apos;t be cancelled once it starts.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {BREAKS.map((b) => (
                      <Button key={b.days} variant="outline" onClick={() => setConfirmBreak(b.days)}>
                        {b.label}
                      </Button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl">Need to talk?</h2>
          <p className="mt-1 text-ink-700">
            If gambling stops being fun, help is free and confidential. See{" "}
            <Link href="/responsible-gaming" className="font-semibold text-green-deep underline underline-offset-2">
              responsible gaming
            </Link>{" "}
            for support services and self-exclusion options.
          </p>
        </Card>
      </div>

      <Modal open={confirmBreak != null} onClose={() => setConfirmBreak(null)} title="Start your break?" size="sm">
        <p className="mt-3 text-ink-700">
          For the next {BREAKS.find((b) => b.days === confirmBreak)?.label}, you won&apos;t be able to deposit or buy tickets. Open tickets still play and pay out. This can&apos;t
          be undone.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            onClick={async () => {
              if (confirmBreak == null) return;
              await takeBreak(confirmBreak);
              toast({ tone: "info", title: "Your break has started" });
              setConfirmBreak(null);
            }}
          >
            Start break
          </Button>
          <Button variant="ghost" onClick={() => setConfirmBreak(null)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </>
  );
}
