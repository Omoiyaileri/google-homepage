"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CheckCircle, Info, WarningCircle, X } from "@phosphor-icons/react";
import { readState, sessionUser, syncNow } from "@/lib/demo/store";

export type AuthView = "login" | "register" | "forgot";
export const REF_KEY = "tbt-referral-code";

type ToastTone = "success" | "info" | "error";
interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  body?: string;
}

interface UiContextValue {
  authView: AuthView | null;
  openAuth: (view: AuthView) => void;
  closeAuth: () => void;
  toast: (t: Omit<Toast, "id">) => void;
}

const UiContext = createContext<UiContextValue | null>(null);

export function useUi(): UiContextValue {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used inside <Providers>");
  return ctx;
}

export function Providers({ children }: { children: ReactNode }) {
  const [authView, setAuthView] = useState<AuthView | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = nextId.current++;
    setToasts((list) => [...list.slice(-2), { ...t, id }]);
    window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 5000);
  }, []);

  // Referral links (/?ref=CODE): remember the code and open registration for signed-out visitors.
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (!ref) return;
    try {
      window.sessionStorage.setItem(REF_KEY, ref.toUpperCase().slice(0, 12));
    } catch {
      // Storage blocked: the code can still be typed in by hand.
    }
    // One-time sync from the URL after hydration; the server never sees query strings here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!sessionUser(readState())) setAuthView("register");
  }, []);

  // Settle finished draws and processed withdrawals while the site is open.
  useEffect(() => {
    syncNow();
    const id = window.setInterval(() => syncNow(), 3000);
    const onFocus = () => syncNow();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const value = useMemo<UiContextValue>(
    () => ({ authView, openAuth: setAuthView, closeAuth: () => setAuthView(null), toast }),
    [authView, toast],
  );

  return (
    <UiContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6">
        {toasts.map((t) => {
          const Icon = t.tone === "success" ? CheckCircle : t.tone === "error" ? WarningCircle : Info;
          return (
            <div
              key={t.id}
              role={t.tone === "error" ? "alert" : "status"}
              className="pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 rounded-xl bg-ink-900 px-4 py-3 text-white shadow-lift"
            >
              <Icon weight="fill" className={t.tone === "error" ? "mt-0.5 size-5 shrink-0 text-[#ff9b8f]" : "mt-0.5 size-5 shrink-0 text-green-wash"} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t.title}</p>
                {t.body && <p className="mt-0.5 text-sm text-white/80">{t.body}</p>}
              </div>
              <button
                type="button"
                onClick={() => setToasts((list) => list.filter((x) => x.id !== t.id))}
                className="-m-1 rounded p-1 text-white/70 hover:text-white"
                aria-label="Dismiss"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </UiContext.Provider>
  );
}
