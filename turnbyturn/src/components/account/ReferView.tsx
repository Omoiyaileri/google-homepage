"use client";

import { useState, useSyncExternalStore } from "react";
import { Copy, Check, WhatsappLogo, ShareNetwork } from "@phosphor-icons/react";
import { AccountHeader, Card, StatusBadge, useAccountUser } from "./AccountShell";
import { Button } from "@/components/ui/Button";
import { useUi } from "@/components/providers/Providers";
import { REFERRAL_REWARD, WELCOME_BONUS } from "@/lib/demo/engine";
import { fmtDate, naira } from "@/lib/format";

const noop = () => () => {};

export function ReferView() {
  const user = useAccountUser();
  const { toast } = useUi();
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  const link = `${origin}/?ref=${user.referralCode}`;
  const shareText = `Join me on Turn By Turn. Same odds for everybody. Use my code ${user.referralCode} when you sign up: ${link}`;

  async function copy(what: "code" | "link") {
    try {
      await navigator.clipboard.writeText(what === "code" ? user.referralCode : link);
      setCopied(what);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      toast({ tone: "error", title: "Couldn't copy", body: "Select the text and copy it instead." });
    }
  }

  const earned = user.referrals.filter((r) => r.rewarded).length * REFERRAL_REWARD;

  return (
    <>
      <AccountHeader title="Refer a friend" sub={`Get ${naira(REFERRAL_REWARD)} for every friend who joins and makes a first deposit.`} />
      <div className="bg-[linear-gradient(120deg,#be185d,#c2410c)] rounded-2xl p-6 text-white shadow-card sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-sun">Your referral code</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span className="rounded-xl bg-white px-4 py-2 font-mono text-2xl font-semibold tracking-widest text-night">{user.referralCode}</span>
          <Button variant="accent" onClick={() => copy("code")}>
            {copied === "code" ? <Check weight="bold" className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied === "code" ? "Copied" : "Copy code"}
          </Button>
        </div>
        <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-sun">Your link</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="min-w-0 max-w-full truncate rounded-xl bg-white/10 px-4 py-2.5 font-mono text-sm">{origin ? link : "…"}</span>
          <Button variant="outline-light" size="sm" onClick={() => copy("link")}>
            {copied === "link" ? "Copied" : "Copy link"}
          </Button>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 font-semibold text-night hover:bg-sun"
          >
            <WhatsappLogo weight="fill" className="size-5" aria-hidden /> Share on WhatsApp
          </a>
          {typeof navigator !== "undefined" && "share" in navigator && (
            <Button variant="outline-light" onClick={() => navigator.share({ title: "Turn By Turn", text: shareText }).catch(() => {})}>
              <ShareNetwork className="size-4" aria-hidden /> More options
            </Button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl">How it works</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-700">
            <li>Share your code or link with a friend who is 18 or older.</li>
            <li>They enter your code when they create their account.</li>
            <li>When they make a first deposit of {naira(WELCOME_BONUS.minDeposit)} or more, you get {naira(REFERRAL_REWARD)} in cash.</li>
          </ol>
          <p className="mt-4 text-sm text-ink-600">Rewards are limited to genuine new players. Terms apply.</p>
        </Card>
        <Card>
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl">Your referrals</h2>
            <p className="text-sm text-ink-600">
              Earned <strong className="font-mono text-ink-900">{naira(earned)}</strong>
            </p>
          </div>
          {user.referrals.length === 0 ? (
            <p className="mt-3 text-ink-700">No referrals yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink-300/60">
              {user.referrals.map((r) => (
                <li key={`${r.name}-${r.at}`} className="flex items-center justify-between gap-3 py-3">
                  <span>
                    <span className="font-medium">{r.name}</span>
                    <span className="block text-sm text-ink-600">Joined {fmtDate(r.at)}</span>
                  </span>
                  <StatusBadge status={r.rewarded ? "completed" : "pending"} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
