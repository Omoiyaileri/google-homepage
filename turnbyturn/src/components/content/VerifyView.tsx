"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CheckCircle, Clock, MagnifyingGlass, WarningCircle } from "@phosphor-icons/react";
import { useDemo } from "@/lib/demo/store";
import type { Ticket } from "@/lib/demo/types";
import { useNow } from "@/lib/hooks";
import { drawId, drawResult, drawStats, drawTime, GAMES, getGame, type Game } from "@/lib/games";
import { fmtDateTime, int, naira } from "@/lib/format";
import { BallRow } from "@/components/ui/Ball";
import { Button } from "@/components/ui/Button";
import { TicketReceipt } from "@/components/lottery/TicketReceipt";

type Lookup =
  | { kind: "draw"; game: Game; n: number }
  | { kind: "ticket"; ticket: Ticket }
  | { kind: "none" }
  | { kind: "empty" };

function parse(id: string, tickets: Ticket[]): Lookup {
  const v = id.trim().toUpperCase();
  if (!v) return { kind: "empty" };
  const draw = /^TBT-(\d{4})-(\d+)$/.exec(v);
  if (draw) {
    const game = GAMES.find((g) => g.code === draw[1]);
    const n = Number(draw[2]) - 1;
    if (game && n >= 0) return { kind: "draw", game, n };
  }
  const ticket = tickets.find((t) => t.id.toUpperCase() === v.replace(/^#/, ""));
  if (ticket) return { kind: "ticket", ticket };
  return { kind: "none" };
}

export function VerifyView() {
  const params = useSearchParams();
  const router = useRouter();
  const { state } = useDemo();
  const now = useNow(10_000);
  const initial = params.get("id") ?? "";
  const [value, setValue] = useState(initial);

  // In production the platform looks tickets up by ID. In the demo, tickets live in this browser.
  const tickets = state ? Object.values(state.users).flatMap((u) => u.tickets) : [];
  const result = parse(initial, tickets);

  function submit(e: FormEvent) {
    e.preventDefault();
    router.replace(`/verify?id=${encodeURIComponent(value.trim())}`, { scroll: false });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-card sm:p-6" role="search">
        <label htmlFor="verify-id" className="block font-semibold">
          Ticket ID or draw ID
        </label>
        <p className="text-sm text-ink-600">
          For example <span className="font-mono">0050-PZ</span> from your receipt, or <span className="font-mono">TBT-0001-95</span>.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            id="verify-id"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="min-h-12 flex-1 rounded-xl border-2 border-ink-300 px-4 font-mono text-base uppercase focus:border-green-deep focus:outline-none"
            autoComplete="off"
            spellCheck={false}
          />
          <Button type="submit" size="lg">
            <MagnifyingGlass weight="bold" className="size-5" aria-hidden /> Verify
          </Button>
        </div>
      </form>

      <div className="mt-6" aria-live="polite">
        {now == null || state == null ? null : result.kind === "draw" ? (
          <DrawProof game={result.game} n={result.n} now={now} />
        ) : result.kind === "ticket" ? (
          <TicketProof t={result.ticket} />
        ) : result.kind === "none" ? (
          <p className="flex items-start gap-3 rounded-2xl bg-void-bg p-5 text-void">
            <WarningCircle weight="fill" className="mt-0.5 size-5 shrink-0" aria-hidden />
            <span>
              We couldn&apos;t find <strong className="font-mono">{initial}</strong>. Check the ID on your receipt and try again. Draw IDs look like{" "}
              <span className="font-mono">TBT-0001-95</span>.
            </span>
          </p>
        ) : (
          <HowToVerify />
        )}
      </div>
    </div>
  );
}

const HOW = [
  { title: "Find your ticket ID", body: "It's on every receipt (e.g. 0050-PZ), in My Tickets, and behind the receipt's QR code.", color: "#c2410c" },
  { title: "Check the draw ID", body: "Each draw has a permanent ID (e.g. TBT-0001-95) with its time, numbers, winners and total payout.", color: "#047857" },
  { title: "See your payout", body: "A verified ticket shows its lines, which numbers matched and when the payout reached your wallet.", color: "#be185d" },
];

function HowToVerify() {
  return (
    <ol className="grid gap-4 sm:grid-cols-3">
      {HOW.map((h, i) => (
        <li key={h.title} className="rounded-2xl bg-white p-5 shadow-card">
          <span className="grid size-9 place-items-center rounded-lg font-display font-bold text-white" style={{ background: h.color }}>
            {i + 1}
          </span>
          <p className="mt-3 font-semibold">{h.title}</p>
          <p className="mt-1 text-sm text-ink-700">{h.body}</p>
        </li>
      ))}
    </ol>
  );
}

function DrawProof({ game, n, now }: { game: Game; n: number; now: number }) {
  const at = drawTime(game, n);
  if (at > now) {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-white p-5 shadow-card">
        <Clock weight="fill" className="mt-0.5 size-6 shrink-0 text-pending" aria-hidden />
        <div>
          <p className="font-semibold">
            Draw <span className="font-mono">{drawId(game, n)}</span> hasn&apos;t happened yet.
          </p>
          <p className="text-ink-700">
            {game.name} · scheduled for {fmtDateTime(at)}. The result will appear here and in the results archive as soon as it closes.
          </p>
        </div>
      </div>
    );
  }
  const r = drawResult(game, n);
  const stats = drawStats(game, n);
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-card">
      <div className="flex items-center gap-3 bg-green-deep px-5 py-3 text-white">
        <CheckCircle weight="fill" className="size-6 text-sun" aria-hidden />
        <p className="font-semibold">Draw found in the public archive</p>
      </div>
      <dl className="grid gap-4 p-5 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-ink-600">Draw ID</dt>
          <dd className="font-mono font-semibold">{drawId(game, n)}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-600">Game</dt>
          <dd className="font-semibold">{game.name}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-600">Drawn at</dt>
          <dd className="font-mono">{fmtDateTime(at)}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-600">Winners · total payout</dt>
          <dd className="font-mono">
            {int(stats.winners)} · {naira(stats.payout)}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="mb-1.5 text-sm text-ink-600">Numbers drawn</dt>
          <dd>
            <BallRow numbers={r.numbers} bonus={r.bonus} bonusName={game.bonus?.name} size={game.drawn > 10 ? "xs" : "sm"} />
          </dd>
        </div>
      </dl>
      <p className="border-t border-ink-300/60 px-5 py-3 text-sm text-ink-700">
        This result is permanent and listed in the{" "}
        <Link href={`/results/${game.slug}`} className="font-semibold text-green-deep underline underline-offset-2">
          {game.name} results archive
        </Link>
        . Demo results come from a seeded generator. Live draws are planned to run on a certified random number generator.
      </p>
    </article>
  );
}

function TicketProof({ t }: { t: Ticket }) {
  const game = getGame(t.gameSlug)!;
  const r = t.status !== "pending" ? drawResult(game, t.drawNo) : null;
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_18rem] md:items-start">
      <article className="overflow-hidden rounded-2xl bg-white shadow-card">
        <div className={`flex items-center gap-3 px-5 py-3 ${t.status === "pending" ? "bg-pending-bg text-pending" : "bg-green-deep text-white"}`}>
          {t.status === "pending" ? <Clock weight="fill" className="size-6" aria-hidden /> : <CheckCircle weight="fill" className="size-6 text-sun" aria-hidden />}
          <p className="font-semibold">
            {t.status === "pending" ? "Ticket recorded. Awaiting draw." : t.status === "won" ? "Ticket verified. Winning ticket, paid." : "Ticket verified. Not a winner this draw."}
          </p>
        </div>
        <dl className="grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-ink-600">Ticket ID</dt>
            <dd className="font-mono font-semibold">{t.id}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-600">Draw ID</dt>
            <dd className="font-mono">
              <Link href={`/verify?id=${drawId(game, t.drawNo)}`} className="text-green-deep underline underline-offset-2">
                {drawId(game, t.drawNo)}
              </Link>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-ink-600">Placed</dt>
            <dd className="font-mono">{fmtDateTime(t.placedAt)}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-600">Draw time</dt>
            <dd className="font-mono">{fmtDateTime(drawTime(game, t.drawNo))}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-ink-600">Payout status</dt>
            <dd className="font-semibold">
              {t.status === "won"
                ? `Paid ${naira(t.winnings ?? 0)} to wallet · ${t.settledAt ? fmtDateTime(t.settledAt) : ""}`
                : t.status === "lost"
                  ? `No payout due · settled ${t.settledAt ? fmtDateTime(t.settledAt) : ""}`
                  : "Settles automatically when the draw closes"}
            </dd>
          </div>
          {r && (
            <div className="sm:col-span-2">
              <dt className="mb-1.5 text-sm text-ink-600">Your lines (drawn numbers highlighted)</dt>
              <dd className="space-y-2">
                {t.lines.map((l, i) => (
                  <BallRow key={i} numbers={l.numbers} bonus={l.bonus} bonusName={game.bonus?.name} size="xs" highlight={r.numbers} />
                ))}
              </dd>
            </div>
          )}
        </dl>
      </article>
      <TicketReceipt t={t} showActions={false} />
    </div>
  );
}
