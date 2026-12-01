"use client";

import { useMemo, useState } from "react";
import { AccountHeader, EmptyState, Pagination, StatusBadge, useAccountUser } from "./AccountShell";
import { PayoutStageBadge } from "./PayoutTracker";
import { Select } from "@/components/ui/Field";
import { fmtDate, fmtTime, lagosDayStart, naira } from "@/lib/format";
import type { TxType } from "@/lib/demo/types";

const PAGE = 10;
const TYPES: Array<{ id: "all" | TxType; label: string }> = [
  { id: "all", label: "All" },
  { id: "deposit", label: "Deposits" },
  { id: "withdrawal", label: "Withdrawals" },
  { id: "wager", label: "Tickets" },
  { id: "winning", label: "Winnings" },
  { id: "bonus", label: "Bonuses" },
];

export function TransactionsView() {
  const user = useAccountUser();
  const [type, setType] = useState<(typeof TYPES)[number]["id"]>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const fromMs = from ? lagosDayStart(from) : -Infinity;
    const toMs = to ? lagosDayStart(to) + 86_400_000 : Infinity;
    return user.transactions.filter((t) => (type === "all" || t.type === type) && t.at >= fromMs && t.at < toMs);
  }, [user.transactions, type, from, to]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * PAGE, current * PAGE);
  const totals = filtered.reduce(
    (acc, t) => {
      if (t.dir === "cr") acc.cr += t.amount;
      else acc.dr += t.amount;
      return acc;
    },
    { cr: 0, dr: 0 },
  );

  return (
    <>
      <AccountHeader title="My transactions" sub="Every naira in and out, with its reference." />
      <div className="mb-5 grid gap-3 rounded-2xl bg-white p-4 shadow-card sm:grid-cols-3">
        <label className="text-sm font-semibold">
          From
          <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className="mt-1 block min-h-12 w-full rounded-xl border-2 border-ink-300 px-3 focus:border-green-deep focus:outline-none" />
        </label>
        <label className="text-sm font-semibold">
          To
          <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className="mt-1 block min-h-12 w-full rounded-xl border-2 border-ink-300 px-3 focus:border-green-deep focus:outline-none" />
        </label>
        <label className="text-sm font-semibold">
          Type
          <Select value={type} onChange={(e) => { setType(e.target.value as typeof type); setPage(1); }} className="mt-1">
            {TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <div className="mb-4 flex flex-wrap gap-x-8 gap-y-2 rounded-2xl bg-paper px-5 py-4 text-sm ring-1 ring-inset ring-ink-300/70">
        <p>
          <span className="text-ink-600">Closing balance</span> <strong className="font-mono text-base">{naira(user.cash)}</strong>
        </p>
        <p>
          <span className="text-ink-600">In (filtered)</span> <strong className="font-mono">{naira(totals.cr)}</strong>
        </p>
        <p>
          <span className="text-ink-600">Out (filtered)</span> <strong className="font-mono">{naira(totals.dr)}</strong>
        </p>
      </div>

      {shown.length === 0 ? (
        <EmptyState title="No transactions" body="Nothing matches these filters." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl bg-white shadow-card md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Transactions</caption>
              <thead className="bg-paper text-ink-700">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Date &amp; time</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Transaction ID</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Particulars</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Credit</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Debit</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Balance</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((t) => (
                  <tr key={t.id} className="border-t border-ink-300/50 align-top">
                    <td className="whitespace-nowrap px-4 py-3">
                      {fmtDate(t.at)}
                      <span className="block text-ink-600">{fmtTime(t.at)} WAT</span>
                    </td>
                    <td className="px-4 py-3 font-mono">{t.id}</td>
                    <td className="px-4 py-3">
                      <span className="block">{t.note}</span>
                      <span className="font-mono text-xs text-ink-600">Ref {t.ref}</span>
                      {t.type === "withdrawal" ? (
                        <span className="ml-2">
                          <PayoutStageBadge tx={t} />
                        </span>
                      ) : (
                        t.status !== "completed" && (
                          <span className="ml-2">
                            <StatusBadge status={t.status} />
                          </span>
                        )
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-green-deep">{t.dir === "cr" ? naira(t.amount) : ""}</td>
                    <td className="px-4 py-3 text-right font-mono">{t.dir === "dr" ? naira(t.amount) : ""}</td>
                    <td className="px-4 py-3 text-right font-mono">{naira(t.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {shown.map((t) => (
              <li key={t.id} className="rounded-2xl bg-white p-4 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{t.note}</p>
                    <p className="text-sm text-ink-600">
                      {fmtDate(t.at)}, {fmtTime(t.at)} · <span className="font-mono">#{t.id}</span>
                    </p>
                  </div>
                  <p className={`shrink-0 font-mono font-semibold ${t.dir === "cr" ? "text-green-deep" : ""}`}>
                    {t.dir === "cr" ? "+" : "−"}
                    {naira(t.amount)}
                  </p>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-ink-600">
                    Balance <span className="font-mono text-ink-900">{naira(t.balance)}</span>
                  </span>
                  {t.type === "withdrawal" ? <PayoutStageBadge tx={t} /> : t.status !== "completed" && <StatusBadge status={t.status} />}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <Pagination page={current} pages={pages} onPage={setPage} />
    </>
  );
}
