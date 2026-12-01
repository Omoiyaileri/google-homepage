"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Bank, CheckCircle, CreditCard, Hash, Info, ArrowsClockwise } from "@phosphor-icons/react";
import { AccountHeader, Card, StatusBadge, useAccountUser } from "./AccountShell";
import { PayoutStageBadge, PayoutTracker } from "./PayoutTracker";
import { useNow } from "@/lib/hooks";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input, Select } from "@/components/ui/Field";
import { useUi } from "@/components/providers/Providers";
import { ApiError, deposit, withdraw } from "@/lib/demo/api";
import { DEPOSIT_RANGE, WELCOME_BONUS, WITHDRAW_RANGE } from "@/lib/demo/engine";
import { fmtDateTime, naira } from "@/lib/format";
import { NIGERIAN_BANKS } from "@/lib/ng";

const CHIPS = [500, 1_000, 2_000, 5_000, 10_000, 20_000, 50_000];
const METHODS = [
  { id: "Card", label: "Debit card", body: "Visa, Mastercard or Verve", Icon: CreditCard },
  { id: "Bank transfer", label: "Bank transfer", body: "Pay into a one-time account", Icon: Bank },
  { id: "USSD", label: "USSD", body: "Dial a code from your bank", Icon: Hash },
];

export function WalletView() {
  const user = useAccountUser();
  const [tab, setTab] = useState<"deposit" | "withdraw">("deposit");
  const recent = user.transactions.filter((t) => t.type === "deposit" || t.type === "withdrawal").slice(0, 5);

  return (
    <>
      <AccountHeader title="My wallet" sub="Deposit and withdraw. Every movement shows in My Transactions." />

      <div className="bg-tbt-gradient relative overflow-hidden rounded-2xl p-6 text-white shadow-card sm:p-8">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-sun">Cash balance</p>
            <p className="mt-1 font-mono text-3xl font-semibold sm:text-4xl">{naira(user.cash)}</p>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-sun">Withdrawable</p>
            <p className="mt-1 font-mono text-2xl font-semibold">{naira(user.withdrawable)}</p>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-sun">Bonus (locked)</p>
            <p className="mt-1 font-mono text-2xl font-semibold">{naira(user.bonus?.status === "active" ? user.bonus.amount : 0)}</p>
            {user.bonus?.status === "active" && (
              <Link href="/account/bonus" className="text-sm text-white underline underline-offset-2">
                See play-through
              </Link>
            )}
          </div>
        </div>
      </div>

      <PayoutStatus />

      <div className="mt-6 rounded-2xl bg-white shadow-card">
        <div role="tablist" aria-label="Wallet actions" className="grid grid-cols-2 border-b border-ink-300/70">
          {(["deposit", "withdraw"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              id={`tab-${t}`}
              aria-selected={tab === t}
              aria-controls={`panel-${t}`}
              onClick={() => setTab(t)}
              className={`relative min-h-14 font-display text-lg font-bold capitalize ${tab === t ? "text-green-deep" : "text-ink-600 hover:text-ink-900"}`}
            >
              {t === "deposit" ? "Deposit" : "Withdraw"}
              <span className={`absolute inset-x-6 bottom-0 h-1 rounded-t-full bg-green-deep ${tab === t ? "" : "hidden"}`} aria-hidden />
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="p-5 sm:p-6">
          {tab === "deposit" ? <DepositForm /> : <WithdrawForm />}
        </div>
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl">Recent deposits &amp; withdrawals</h2>
          <Link href="/account/transactions" className="font-semibold text-green-deep underline underline-offset-2">
            All transactions
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-3 text-ink-700">Nothing yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-ink-300/60">
            {recent.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-medium">{t.note}</p>
                  <p className="text-sm text-ink-600">
                    {fmtDateTime(t.at)} · <span className="font-mono">{t.ref}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {t.type === "withdrawal" ? <PayoutStageBadge tx={t} /> : t.status !== "completed" && <StatusBadge status={t.status} />}
                  <span className={`font-mono font-semibold ${t.dir === "cr" ? "text-green-deep" : ""}`}>
                    {t.dir === "cr" ? "+" : "−"}
                    {naira(t.amount)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

/** Most recent withdrawals with their Processing → Approved → Paid timeline. */
function PayoutStatus() {
  const user = useAccountUser();
  const now = useNow(10_000);
  const recent = user.transactions.filter(
    (t) => t.type === "withdrawal" && (t.status === "pending" || (now != null && (t.completesAt ?? t.at) > now - 86_400_000)),
  );
  if (recent.length === 0) return null;
  return (
    <section aria-labelledby="payout-status" className="mt-6">
      <h2 id="payout-status" className="mb-3 text-xl">
        Payout status
      </h2>
      <div className="grid gap-3">
        {recent.slice(0, 3).map((t) => (
          <PayoutTracker key={t.id} tx={t} />
        ))}
      </div>
    </section>
  );
}

function DepositForm() {
  const user = useAccountUser();
  const { toast } = useUi();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState(METHODS[0].id);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ amount: number; bonus: number } | null>(null);
  const value = Number(amount);
  const firstDeposit = user.firstDepositAt == null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!Number.isInteger(value) || value < DEPOSIT_RANGE.min || value > DEPOSIT_RANGE.max) {
      setError(`Enter an amount between ${naira(DEPOSIT_RANGE.min)} and ${naira(DEPOSIT_RANGE.max)}.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const r = await deposit(value, method);
      setDone({ amount: value, bonus: r.bonusAwarded });
      toast({ tone: "success", title: `${naira(value)} added`, body: r.bonusAwarded ? `Plus a ${naira(r.bonusAwarded)} welcome bonus.` : undefined });
      setAmount("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The deposit didn't go through. You haven't been charged.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="py-6 text-center">
        <CheckCircle weight="fill" className="mx-auto size-14 text-green-deep" aria-hidden />
        <p className="mt-3 font-display text-2xl font-bold">{naira(done.amount)} deposited</p>
        {done.bonus > 0 && <p className="mt-1 text-ink-700">Your {naira(done.bonus)} welcome bonus is active. Play {naira(done.bonus * WELCOME_BONUS.wagerX)} to unlock it.</p>}
        <p className="mt-1 text-ink-700">New balance: <strong className="font-mono">{naira(user.cash)}</strong></p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/lottery" className="inline-flex min-h-11 items-center rounded-full bg-green-deep px-5 font-semibold text-white hover:bg-night">
            Play now
          </Link>
          <Button variant="outline" onClick={() => setDone(null)}>
            Deposit again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {firstDeposit && (
        <p className="flex gap-2 rounded-xl bg-sun/40 px-4 py-3 text-sm text-ink-900">
          <Info weight="fill" className="mt-0.5 size-4 shrink-0 text-green-deep" aria-hidden />
          First deposit of {naira(WELCOME_BONUS.minDeposit)} or more gets a 100% welcome bonus, up to {naira(WELCOME_BONUS.cap)}.
        </p>
      )}
      <FormError>{error}</FormError>
      <Field label="Amount" hint={`Between ${naira(DEPOSIT_RANGE.min)} and ${naira(DEPOSIT_RANGE.max)}.${user.limits.dailyDeposit ? ` Your daily limit is ${naira(user.limits.dailyDeposit)}.` : ""}`}>
        {(p) => (
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-semibold text-ink-700">₦</span>
            <Input {...p} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className="pl-9 font-mono text-lg" placeholder="0" />
          </div>
        )}
      </Field>
      <div className="flex flex-wrap gap-2" aria-label="Quick amounts">
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setAmount(String(c))}
            aria-pressed={value === c}
            className={`min-h-11 rounded-full px-4 font-semibold transition-colors ${value === c ? "bg-green-deep text-white" : "border-2 border-ink-300 hover:border-green-deep"}`}
          >
            {naira(c)}
          </button>
        ))}
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Payment method</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {METHODS.map(({ id, label, body, Icon }) => (
            <label key={id} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors ${method === id ? "border-green-deep bg-sun/25" : "border-ink-300 hover:border-ink-600"}`}>
              <input type="radio" name="method" value={id} checked={method === id} onChange={() => setMethod(id)} className="mt-1 size-4 accent-green-deep" />
              <span>
                <span className="flex items-center gap-2 font-semibold">
                  <Icon weight="fill" className="size-5 text-green-deep" aria-hidden /> {label}
                </span>
                <span className="text-sm text-ink-600">{body}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-sm text-ink-600">Demo: no payment is taken. Your balance is topped up straight away.</p>
      <Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto">
        Deposit {value > 0 ? naira(value) : ""}
      </Button>
    </form>
  );
}

function WithdrawForm() {
  const user = useAccountUser();
  const { toast } = useUi();
  const [amount, setAmount] = useState("");
  const [bank, setBank] = useState(user.bankAccount?.bank ?? "");
  const [accountNumber, setAccountNumber] = useState(user.bankAccount?.accountNumber ?? "");
  const [accountName, setAccountName] = useState(user.bankAccount?.accountName ?? `${user.firstName} ${user.lastName}`);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);
  const value = Number(amount);
  const pending = user.transactions.filter((t) => t.type === "withdrawal" && t.status === "pending");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string | undefined> = {};
    if (!Number.isInteger(value) || value < WITHDRAW_RANGE.min) next.amount = `The minimum withdrawal is ${naira(WITHDRAW_RANGE.min)}.`;
    else if (value > user.withdrawable) next.amount = `You can withdraw up to ${naira(user.withdrawable)}.`;
    if (!bank) next.bank = "Choose your bank.";
    if (!/^\d{10}$/.test(accountNumber)) next.accountNumber = "Account numbers have 10 digits.";
    if (!accountName.trim()) next.accountName = "Enter the account name.";
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    setBusy(true);
    try {
      await withdraw(value, { bank, accountNumber, accountName: accountName.trim() });
      toast({ tone: "success", title: "Withdrawal requested", body: `${naira(value)} to ${bank}. We'll message you when it's paid.` });
      setAmount("");
    } catch (err) {
      setErrors({ form: err instanceof ApiError ? err.message : "Couldn't request the withdrawal." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {pending.length > 0 && (
        <p className="flex flex-wrap items-center gap-2 rounded-xl bg-pending-bg px-4 py-3 text-sm text-pending">
          <ArrowsClockwise weight="bold" className="size-4" aria-hidden />
          <span className="font-semibold">
            {pending.length} withdrawal{pending.length > 1 ? "s" : ""} in progress. Track {pending.length > 1 ? "them" : "it"} under Payout status above.
          </span>
        </p>
      )}
      <FormError>{errors.form}</FormError>
      <Field label="Amount" error={errors.amount} hint={`You can withdraw ${naira(user.withdrawable)}. Minimum ${naira(WITHDRAW_RANGE.min)}.`}>
        {(p) => (
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-semibold text-ink-700">₦</span>
            <Input {...p} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className="pl-9 font-mono text-lg" placeholder="0" />
          </div>
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Bank" error={errors.bank}>
          {(p) => (
            <Select {...p} value={bank} onChange={(e) => setBank(e.target.value)}>
              <option value="">Choose your bank…</option>
              {NIGERIAN_BANKS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Account number" error={errors.accountNumber}>
          {(p) => <Input {...p} inputMode="numeric" maxLength={10} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))} className="font-mono" />}
        </Field>
      </div>
      <Field label="Account name" error={errors.accountName} hint="Must match the name on your Turn By Turn account.">
        {(p) => <Input {...p} value={accountName} onChange={(e) => setAccountName(e.target.value)} />}
      </Field>
      <p className="text-sm text-ink-600">Demo: withdrawals show as pending, then complete after 2 minutes.</p>
      <Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto">
        Withdraw {value > 0 ? naira(value) : ""}
      </Button>
    </form>
  );
}
