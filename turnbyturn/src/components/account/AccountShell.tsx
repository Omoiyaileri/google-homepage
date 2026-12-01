"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LockKey } from "@phosphor-icons/react";
import { useDemo } from "@/lib/demo/store";
import type { PublicUser } from "@/lib/demo/types";
import { initials, naira } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { useUi } from "@/components/providers/Providers";
import { ACCOUNT_NAV } from "@/components/layout/nav";
import { AccountIcon } from "@/components/layout/AccountIcon";
import { RingPattern } from "@/components/brand/Patterns";

export function useAccountUser(): PublicUser {
  const { user } = useDemo();
  if (!user) throw new Error("useAccountUser must be used inside <AccountShell>");
  return user;
}

export function AccountShell({ children }: { children: ReactNode }) {
  const { ready, user } = useDemo();
  const { openAuth } = useUi();
  const pathname = usePathname();

  if (!ready) {
    return (
      <div className="container-tbt grid gap-6 py-8 lg:grid-cols-[17rem_minmax(0,1fr)]" aria-busy>
        <div className="hidden h-96 animate-pulse rounded-2xl bg-white lg:block" />
        <div className="h-96 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-tbt py-16">
        <div className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-sun/60 text-night">
            <LockKey weight="fill" className="size-7" aria-hidden />
          </span>
          <h1 className="mt-4 text-2xl">Log in to see your account</h1>
          <p className="mt-2 text-ink-700">Your tickets, wallet and messages live here.</p>
          <div className="mt-6 grid gap-2">
            <Button size="lg" onClick={() => openAuth("login")}>
              Log in
            </Button>
            <Button variant="outline" onClick={() => openAuth("register")}>
              Create an account
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-tbt grid gap-6 py-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:py-10">
      <aside className="bg-pop-gradient relative isolate overflow-hidden rounded-2xl text-white lg:sticky lg:top-24">
        <RingPattern id="acct-rings" className="absolute inset-0 -z-10 text-white" opacity={0.06} />
        <div className="flex items-center gap-3 p-4 lg:block lg:p-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sun font-display text-lg font-bold text-night lg:size-12">{initials(user.firstName, user.lastName)}</span>
            <div className="min-w-0">
              <p className="truncate font-semibold">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-sm text-white/80">Player ID {user.playerId}</p>
            </div>
          </div>
          <div className="shrink-0 text-right lg:mt-4 lg:rounded-xl lg:bg-white/8 lg:p-3 lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-wide text-sun">Cash balance</p>
            <p className="font-mono text-lg font-semibold lg:text-xl">{naira(user.cash)}</p>
            {user.bonus?.status === "active" && <p className="hidden text-sm text-white/85 lg:block">Bonus {naira(user.bonus.amount)} (locked)</p>}
          </div>
        </div>
        <nav aria-label="My account">
          <ul className="grid grid-cols-4 gap-1 px-2 pb-2 lg:block lg:space-y-0.5 lg:px-3 lg:pb-3">
            {ACCOUNT_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-semibold transition-colors lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-[15px] lg:font-medium ${
                      active ? "bg-sun text-night" : "text-white/90 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <AccountIcon name={item.icon} className="size-5 shrink-0" />
                    <span className="whitespace-nowrap lg:hidden">{item.short}</span>
                    <span className="hidden whitespace-nowrap lg:inline">{item.label}</span>
                    {item.icon === "inbox" && user.unread > 0 && (
                      <span
                        className={`absolute right-1.5 top-1 rounded-full px-1.5 text-[10px] font-bold lg:static lg:ml-auto lg:px-2 lg:text-xs ${active ? "bg-night text-white" : "bg-sun text-night"}`}
                      >
                        {user.unread}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function AccountHeader({ title, sub, action }: { title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1.5 text-ink-700">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-white p-5 shadow-card sm:p-6 ${className}`}>{children}</section>;
}

export function StatusBadge({ status }: { status: "pending" | "won" | "lost" | "completed" | "failed" | "active" | "released" | "expired" }) {
  const map: Record<string, string> = {
    pending: "bg-pending-bg text-pending",
    won: "bg-green-deep text-white",
    lost: "bg-paper text-ink-700 ring-1 ring-inset ring-ink-300",
    completed: "bg-sun/60 text-night",
    failed: "bg-void-bg text-void",
    active: "bg-sun/60 text-night",
    released: "bg-green-deep text-white",
    expired: "bg-paper text-ink-700 ring-1 ring-inset ring-ink-300",
  };
  const label: Record<string, string> = { pending: "Pending", won: "Won", lost: "Not a winner", completed: "Completed", failed: "Failed", active: "Active", released: "Released", expired: "Expired" };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${map[status]}`}>{label[status]}</span>;
}

export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1);
  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
      <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)} className="min-h-11 rounded-full px-4 font-semibold text-green-deep hover:bg-sun/40 disabled:text-ink-400 disabled:hover:bg-transparent">
        Previous
      </button>
      {nums.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - nums[i - 1] > 1 && <span className="px-1 text-ink-600">…</span>}
          <button
            type="button"
            onClick={() => onPage(p)}
            aria-current={p === page ? "page" : undefined}
            className={`grid size-11 place-items-center rounded-full font-semibold ${p === page ? "bg-green-deep text-white" : "hover:bg-sun/40"}`}
          >
            {p}
          </button>
        </span>
      ))}
      <button type="button" disabled={page === pages} onClick={() => onPage(page + 1)} className="min-h-11 rounded-full px-4 font-semibold text-green-deep hover:bg-sun/40 disabled:text-ink-400 disabled:hover:bg-transparent">
        Next
      </button>
    </nav>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-ink-300 bg-white/60 p-8 text-center">
      <p className="font-display text-xl font-bold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-ink-700">{body}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
