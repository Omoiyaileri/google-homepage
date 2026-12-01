"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CaretDown, Gift, List, PokerChip, Question, SealCheck, SignOut, SoccerBall, Ticket, Trophy, Wallet, X } from "@phosphor-icons/react";
import { Logo, Symbol } from "@/components/brand/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useUi } from "@/components/providers/Providers";
import { useDemo } from "@/lib/demo/store";
import { logout } from "@/lib/demo/api";
import { initials, naira } from "@/lib/format";
import type { PublicUser } from "@/lib/demo/types";
import { ACCOUNT_NAV, MAIN_NAV, type NavIcon } from "./nav";
import { AccountIcon } from "./AccountIcon";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { ready, user } = useDemo();
  const { openAuth } = useUi();
  const [drawer, setDrawer] = useState(false);

  return (
    <>
    <header className="tbt-nav sticky top-0 z-40 text-white shadow-[0_2px_0_rgb(0_0_0/0.15)]">
      <div className="container-tbt flex h-16 items-stretch gap-3 lg:h-[72px]">
        <Link href="/" className="flex shrink-0 items-center rounded-md" aria-label="Turn By Turn home">
          <Symbol version="reversed" size={64} className="h-auto w-16 lg:hidden" />
          <Logo version="reversed" width={176} priority className="hidden h-auto w-[176px] lg:block xl:w-[196px]" />
        </Link>

        <nav aria-label="Main" className="ml-2 hidden items-stretch lg:flex xl:ml-6">
          {MAIN_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-w-[4.3rem] flex-col items-center justify-center gap-1 px-1.5 text-[11px] font-semibold uppercase tracking-wide transition-colors xl:min-w-[5.2rem] xl:px-2.5 xl:text-[11.5px] ${
                  active ? "bg-sun text-night" : "text-white/90 hover:bg-white/8 hover:text-white"
                }`}
              >
                <NavGlyph name={item.icon} className="size-7" />
                <span className="whitespace-nowrap">{item.label}</span>
                {item.soon && (
                  <span className={`absolute right-1 top-1.5 rounded-full px-1.5 text-[9px] font-bold ${active ? "bg-night text-white" : "bg-sun text-night"}`}>SOON</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {!ready ? (
            <div className="flex items-center gap-2" aria-hidden>
              <span className="h-9 w-20 animate-pulse rounded-full bg-white/10" />
              <span className="hidden h-9 w-24 animate-pulse rounded-full bg-white/10 sm:block" />
            </div>
          ) : user ? (
            <>
              <span className="hidden sm:block">
                <ButtonLink href="/account/wallet" variant="accent" size="sm" className="uppercase tracking-wide shadow-[0_3px_0_#c98a00]">
                  <Wallet weight="fill" className="size-4" aria-hidden /> Deposit
                </ButtonLink>
              </span>
              <Link href="/account/wallet" className="rounded-lg px-1 leading-tight hover:bg-white/5" aria-label={`Cash balance ${naira(user.cash)}. Open wallet`}>
                <span className="flex items-center gap-1.5 font-mono text-[13px] font-semibold tabular-nums">
                  <Wallet weight="fill" className="size-3.5 text-sun" aria-hidden /> {naira(user.cash)}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[13px] tabular-nums text-white/85">
                  <Gift weight="fill" className="size-3.5 text-sun" aria-hidden /> {naira(user.bonus?.status === "active" ? user.bonus.amount : 0)}
                </span>
              </Link>
              <AccountMenu user={user} />
            </>
          ) : (
            <div className="flex overflow-hidden rounded-full bg-sun shadow-[0_3px_0_#c98a00]">
              <button type="button" onClick={() => openAuth("login")} className="min-h-10 px-4 text-sm font-bold text-night hover:bg-white sm:px-5">
                Login
              </button>
              <span className="w-px bg-night/30" aria-hidden />
              <button type="button" onClick={() => openAuth("register")} className="min-h-10 px-4 text-sm font-bold text-night hover:bg-white sm:px-5">
                Register
              </button>
            </div>
          )}
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full hover:bg-white/10 lg:hidden"
            aria-label="Open menu"
            aria-expanded={drawer}
            aria-controls="mobile-menu"
            onClick={() => setDrawer(true)}
          >
            <List className="size-6" aria-hidden />
          </button>
        </div>
      </div>


      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} pathname={pathname} user={ready ? user : null} onAuth={(v) => { setDrawer(false); openAuth(v); }} />
    </header>
      {/* Mobile section bar: icons over labels, scrolls sideways */}
      <nav aria-label="Sections" className="tbt-nav border-t border-white/10 lg:hidden">
        <ul className="scrollbar-none flex overflow-x-auto px-2">
          {MAIN_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-14 min-w-[4.6rem] flex-col items-center justify-center gap-0.5 px-2 text-[10.5px] font-semibold uppercase tracking-wide ${active ? "text-sun" : "text-white/85"}`}
                >
                  <NavGlyph name={item.icon} className="size-6" />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {active && <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-sun" aria-hidden />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="pop-stripe h-1" aria-hidden />
    </>
  );
}

const GLYPHS = { lottery: Ticket, casino: PokerChip, npfl: SoccerBall, results: Trophy, verify: SealCheck, promotions: Gift, help: Question };

function NavGlyph({ name, className }: { name: NavIcon; className?: string }) {
  const Icon = GLYPHS[name];
  return <Icon weight="fill" className={className} aria-hidden />;
}

function AccountMenu({ user }: { user: PublicUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative hidden lg:block" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2 hover:bg-white/10"
      >
        <span className="relative grid size-9 place-items-center rounded-full bg-sun font-display text-sm font-bold text-night">
          {initials(user.firstName, user.lastName)}
          {user.unread > 0 && (
            <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-bold text-night ring-2 ring-night">
              {user.unread}
            </span>
          )}
        </span>
        <CaretDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        <span className="sr-only">Account menu{user.unread ? `, ${user.unread} unread messages` : ""}</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-2 w-72 animate-slide-up overflow-hidden rounded-2xl bg-white text-ink-900 shadow-lift">
          <div className="bg-paper px-4 py-3">
            <p className="font-semibold">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-sm text-ink-600">Player ID {user.playerId}</p>
            <div className="mt-2 flex gap-4 text-sm">
              <span>
                <span className="text-ink-600">Cash</span> <strong className="font-mono">{naira(user.cash)}</strong>
              </span>
              {user.bonus?.status === "active" && (
                <span>
                  <span className="text-ink-600">Bonus</span> <strong className="font-mono">{naira(user.bonus.amount)}</strong>
                </span>
              )}
            </div>
          </div>
          <ul className="py-1">
            {ACCOUNT_NAV.map((item) => (
              <li key={item.href}>
                <Link role="menuitem" href={item.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-3 px-4 text-[15px] hover:bg-paper">
                  <span className="text-green-deep">
                    <AccountIcon name={item.icon} />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {item.icon === "inbox" && user.unread > 0 && (
                    <span className="rounded-full bg-green-deep px-2 py-0.5 text-xs font-bold text-white">{user.unread}</span>
                  )}
                </Link>
              </li>
            ))}
            <li className="mt-1 border-t border-ink-300/60 pt-1">
              <button role="menuitem" type="button" onClick={() => logout()} className="flex min-h-11 w-full items-center gap-3 px-4 text-left text-[15px] hover:bg-paper">
                <SignOut className="size-5 text-ink-600" aria-hidden />
                Log out
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

function MobileDrawer({
  open,
  onClose,
  pathname,
  user,
  onAuth,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
  user: PublicUser | null;
  onAuth: (v: "login" | "register") => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
      <button type="button" className="absolute inset-0 animate-fade-in bg-ink-900/60" aria-label="Close menu" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] animate-fade-in flex-col overflow-y-auto bg-[#003322] text-white shadow-lift">
        <div className="flex h-16 items-center justify-between px-4">
          <span className="font-display text-lg font-bold">Menu</span>
          <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full hover:bg-white/10" aria-label="Close menu">
            <X className="size-6" aria-hidden />
          </button>
        </div>
        {user && (
          <div className="mx-4 mb-3 rounded-2xl bg-white/8 p-4">
            <p className="font-semibold">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-sm text-white/80">Player ID {user.playerId}</p>
            <p className="mt-2 font-mono text-xl font-semibold">{naira(user.cash)}</p>
            <ButtonLink href="/account/wallet" onClick={onClose} variant="accent" size="sm" className="mt-3 w-full">
              Deposit
            </ButtonLink>
          </div>
        )}
        <nav aria-label="Main" className="px-2">
          <ul>
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="flex min-h-12 items-center gap-2 rounded-xl px-3 text-base font-semibold hover:bg-white/10 aria-[current=page]:bg-white/10"
                >
                  {item.label}
                  {item.soon && <span className="rounded-full bg-sun px-1.5 py-px text-[10px] font-bold uppercase text-night">Soon</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {user ? (
          <div className="mt-3 border-t border-white/15 px-2 pt-3">
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-sun">My account</p>
            <ul>
              {ACCOUNT_NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={onClose} className="flex min-h-11 items-center gap-3 rounded-xl px-3 hover:bg-white/10">
                    <AccountIcon name={item.icon} className="size-5 text-sun" />
                    <span className="flex-1">{item.label}</span>
                    {item.icon === "inbox" && user.unread > 0 && <span className="rounded-full bg-sun px-2 text-xs font-bold text-night">{user.unread}</span>}
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => { logout(); onClose(); }} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-white/10">
                  <SignOut className="size-5 text-sun" aria-hidden />
                  Log out
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <div className="mt-auto grid gap-2 p-4">
            <Button variant="accent" onClick={() => onAuth("register")}>
              Register
            </Button>
            <Button variant="outline-light" onClick={() => onAuth("login")}>
              Log in
            </Button>
          </div>
        )}
        <p className="mt-6 px-5 pb-6 text-sm text-white/80">18+ only. Play responsibly.</p>
      </div>
    </div>
  );
}
