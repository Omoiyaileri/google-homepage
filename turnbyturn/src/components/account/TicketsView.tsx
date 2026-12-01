"use client";

import { useMemo, useState } from "react";
import { Receipt as ReceiptIcon } from "@phosphor-icons/react";
import { AccountHeader, EmptyState, Pagination, StatusBadge, useAccountUser } from "./AccountShell";
import { ButtonLink, Button } from "@/components/ui/Button";
import { BallRow } from "@/components/ui/Ball";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Field";
import { TicketReceipt } from "@/components/lottery/TicketReceipt";
import { drawId, drawResult, drawTime, GAMES, getGame } from "@/lib/games";
import { fmtDateTime, lagosDayStart, naira, pad } from "@/lib/format";
import type { Ticket } from "@/lib/demo/types";

const PAGE = 6;

export function TicketsView() {
  const user = useAccountUser();
  const [status, setStatus] = useState<"all" | Ticket["status"]>("all");
  const [game, setGame] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Ticket | null>(null);

  const filtered = useMemo(() => {
    const fromMs = from ? lagosDayStart(from) : -Infinity;
    const toMs = to ? lagosDayStart(to) + 86_400_000 : Infinity;
    return user.tickets.filter(
      (t) => (status === "all" || t.status === status) && (game === "all" || t.gameSlug === game) && t.placedAt >= fromMs && t.placedAt < toMs,
    );
  }, [user.tickets, status, game, from, to]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * PAGE, current * PAGE);
  const reset = () => setPage(1);

  return (
    <>
      <AccountHeader title="My tickets" sub="Every ticket, its draw ID and its result." action={<ButtonLink href="/lottery">Buy a ticket</ButtonLink>} />

      <div className="mb-5 grid gap-3 rounded-2xl bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold">
          Status
          <Select value={status} onChange={(e) => { setStatus(e.target.value as typeof status); reset(); }} className="mt-1">
            <option value="all">All tickets</option>
            <option value="pending">Pending</option>
            <option value="won">Won</option>
            <option value="lost">Not a winner</option>
          </Select>
        </label>
        <label className="text-sm font-semibold">
          Game
          <Select value={game} onChange={(e) => { setGame(e.target.value); reset(); }} className="mt-1">
            <option value="all">All games</option>
            {GAMES.map((g) => (
              <option key={g.slug} value={g.slug}>
                {g.name}
              </option>
            ))}
          </Select>
        </label>
        <label className="text-sm font-semibold">
          From
          <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); reset(); }} className="mt-1 block min-h-12 w-full rounded-xl border-2 border-ink-300 px-3 focus:border-green-deep focus:outline-none" />
        </label>
        <label className="text-sm font-semibold">
          To
          <input type="date" value={to} onChange={(e) => { setTo(e.target.value); reset(); }} className="mt-1 block min-h-12 w-full rounded-xl border-2 border-ink-300 px-3 focus:border-green-deep focus:outline-none" />
        </label>
      </div>

      <p className="mb-3 text-sm text-ink-600" aria-live="polite">
        {filtered.length} ticket{filtered.length === 1 ? "" : "s"}
      </p>

      {shown.length === 0 ? (
        <EmptyState title="No tickets here" body={user.tickets.length ? "Try different filters." : "Once you buy a ticket, it shows up here with its draw ID and receipt."} action={<ButtonLink href="/lottery">Play now</ButtonLink>} />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {shown.map((t) => (
            <TicketStub key={t.id} t={t} onOpen={() => setOpen(t)} />
          ))}
        </ul>
      )}
      <Pagination page={current} pages={pages} onPage={setPage} />

      <Modal open={open != null} onClose={() => setOpen(null)} title={open ? `Ticket #${open.id}` : "Ticket"} size="sm">
        {open && (
          <div className="mt-4">
            <TicketReceipt t={open} />
          </div>
        )}
      </Modal>
    </>
  );
}

function TicketStub({ t, onOpen }: { t: Ticket; onOpen: () => void }) {
  const game = getGame(t.gameSlug)!;
  const result = t.status !== "pending" ? drawResult(game, t.drawNo) : null;
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card sm:flex-row">
      <div className="min-w-0 flex-1 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-display text-lg font-bold">{game.name}</p>
            <p className="font-mono text-sm text-ink-700">
              #{t.id} · {drawId(game, t.drawNo)}
            </p>
            <p className="text-sm text-ink-600">Draw {fmtDateTime(drawTime(game, t.drawNo))}</p>
          </div>
          <StatusBadge status={t.status} />
        </div>
        <ul className="mt-4 space-y-2">
          {t.lines.map((l, i) => (
            <li key={i} className="flex flex-wrap items-center justify-between gap-2">
              <BallRow numbers={l.numbers} bonus={l.bonus} bonusName={game.bonus?.name} size="xs" highlight={result ? result.numbers : undefined} />
              <span className="font-mono text-sm text-ink-700">{naira(l.stake)}</span>
            </li>
          ))}
        </ul>
        {result && (
          <div className="mt-3 rounded-xl bg-paper px-3 py-2 text-sm">
            <span className="text-ink-600">Drawn: </span>
            <span className="font-mono font-semibold">
              {result.numbers.map((x) => pad(x)).join(" ")}
              {result.bonus != null ? ` + ${pad(result.bonus)}` : ""}
            </span>
          </div>
        )}
      </div>
      <div className="relative flex shrink-0 items-center justify-between gap-2 border-t-2 border-dashed border-ink-300 bg-paper px-4 py-3 text-center sm:w-36 sm:flex-col sm:justify-center sm:border-l-2 sm:border-t-0 sm:p-4">
        <span className="absolute -left-2.5 -top-2.5 hidden size-5 rounded-full bg-paper shadow-inner sm:block" aria-hidden />
        <span className="absolute -bottom-2.5 -left-2.5 hidden size-5 rounded-full bg-paper shadow-inner sm:block" aria-hidden />
        <div className="text-left sm:text-center">
          <p className="text-xs font-semibold uppercase text-ink-600">{t.status === "won" ? "Paid to wallet" : "Stake"}</p>
          <p className={`font-display text-xl font-bold ${t.status === "won" ? "text-green-deep" : ""}`}>{naira(t.status === "won" ? (t.winnings ?? 0) : t.total)}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onOpen}>
          <ReceiptIcon weight="fill" className="size-4" aria-hidden /> Receipt
        </Button>
      </div>
    </li>
  );
}
