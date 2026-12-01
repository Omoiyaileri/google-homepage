"use client";

import { Gift } from "@phosphor-icons/react";
import { AccountHeader, Card, EmptyState, StatusBadge, useAccountUser } from "./AccountShell";
import { ButtonLink } from "@/components/ui/Button";
import { WELCOME_BONUS } from "@/lib/demo/engine";
import { fmtDate, naira } from "@/lib/format";

export function BonusView() {
  const user = useAccountUser();
  const b = user.bonus;
  const referralRewards = user.transactions.filter((t) => t.type === "bonus" && t.ref.startsWith("REF-"));

  return (
    <>
      <AccountHeader title="My bonus" sub="Bonuses, their play-through and when they unlock." />
      {!b ? (
        <EmptyState
          title="No bonus yet"
          body={`Make a first deposit of ${naira(WELCOME_BONUS.minDeposit)} or more and we'll match it 100%, up to ${naira(WELCOME_BONUS.cap)}.`}
          action={<ButtonLink href="/account/wallet">Deposit now</ButtonLink>}
        />
      ) : (
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-xl bg-green-wash/60 text-willow">
                <Gift weight="fill" className="size-7" aria-hidden />
              </span>
              <div>
                <h2 className="text-xl">{b.name}</h2>
                <p className="text-sm text-ink-600">Granted {fmtDate(b.grantedAt)}</p>
              </div>
            </div>
            <StatusBadge status={b.status} />
          </div>
          <p className="mt-5 font-display text-4xl font-bold text-green-deep">{naira(b.amount)}</p>
          <div className="mt-5">
            <div className="flex justify-between text-sm">
              <span className="font-semibold">Play-through</span>
              <span className="font-mono">
                {naira(b.wagered)} / {naira(b.wagerTarget)}
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-paper ring-1 ring-inset ring-ink-300" role="progressbar" aria-valuemin={0} aria-valuemax={b.wagerTarget} aria-valuenow={b.wagered} aria-label="Bonus play-through">
              <div className="h-full rounded-full bg-green-core transition-all" style={{ width: `${Math.min(100, (b.wagered / b.wagerTarget) * 100)}%` }} />
            </div>
            <p className="mt-2 text-sm text-ink-700">
              {b.status === "active"
                ? `Buy ${naira(b.wagerTarget - b.wagered)} more in tickets by ${fmtDate(b.expiresAt)} and the bonus moves to your cash balance.`
                : b.status === "released"
                  ? `Released to your cash balance on ${fmtDate(b.releasedAt ?? b.grantedAt)}.`
                  : "This bonus expired before the play-through was met."}
            </p>
          </div>
          {b.status === "active" && (
            <div className="mt-5">
              <ButtonLink href="/lottery">Play tickets</ButtonLink>
            </div>
          )}
        </Card>
      )}

      <Card className="mt-6">
        <h2 className="text-xl">Referral rewards</h2>
        {referralRewards.length === 0 ? (
          <p className="mt-2 text-ink-700">No referral rewards yet. Share your code from Refer a friend.</p>
        ) : (
          <ul className="mt-3 divide-y divide-ink-300/60">
            {referralRewards.map((t) => (
              <li key={t.id} className="flex justify-between gap-3 py-3">
                <span>
                  {t.note}
                  <span className="block text-sm text-ink-600">{fmtDate(t.at)}</span>
                </span>
                <span className="font-mono font-semibold text-green-deep">+{naira(t.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-6">
        <h2 className="text-xl">Bonus terms (summary)</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink-700">
          <li>Welcome bonus: 100% of your first deposit, up to {naira(WELCOME_BONUS.cap)}, on deposits of {naira(WELCOME_BONUS.minDeposit)} or more.</li>
          <li>Bonus money is locked until you buy tickets worth {WELCOME_BONUS.wagerX}× the bonus within {WELCOME_BONUS.days} days.</li>
          <li>Once the play-through is met, the bonus moves to your cash balance and can be withdrawn.</li>
          <li>One welcome bonus per person. Full terms on the promotions page.</li>
        </ul>
      </Card>
    </>
  );
}
