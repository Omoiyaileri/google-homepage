"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GAMES } from "@/lib/games";

export function ResultsTabs() {
  const pathname = usePathname();
  const tabs = [{ href: "/results", label: "All games" }, ...GAMES.map((g) => ({ href: `/results/${g.slug}`, label: g.name }))];
  return (
    <nav aria-label="Results by game" className="border-b border-ink-300/70 bg-white">
      <div className="container-tbt scrollbar-none flex gap-1 overflow-x-auto">
        {tabs.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-13 shrink-0 items-center px-4 font-semibold transition-colors ${active ? "text-green-deep" : "text-ink-700 hover:text-ink-900"}`}
            >
              {t.label}
              <span className={`absolute inset-x-3 bottom-0 h-1 rounded-t-full bg-green-deep ${active ? "" : "hidden"}`} aria-hidden />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
