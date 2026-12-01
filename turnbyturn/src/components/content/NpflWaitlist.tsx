"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { ApiError, joinNpflWaitlist } from "@/lib/demo/api";

export function NpflWaitlist() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await joinNpflWaitlist(value);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't add you. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p className="flex items-center gap-3 rounded-2xl bg-white p-5 font-semibold text-ink-900 shadow-card">
        <CheckCircle weight="fill" className="size-7 text-green-deep" aria-hidden />
        You&apos;re on the list. We&apos;ll let you know the moment NPFL betting opens.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl bg-white p-5 text-ink-900 shadow-card sm:p-6">
      <Field label="Mobile number or email" error={error} hint="We'll only use it to tell you when NPFL betting launches.">
        {(p) => <Input {...p} value={value} onChange={(e) => setValue(e.target.value)} placeholder="0801 234 5678 or you@example.com" />}
      </Field>
      <Button type="submit" className="mt-4 w-full sm:w-auto" loading={busy}>
        Notify me
      </Button>
    </form>
  );
}
