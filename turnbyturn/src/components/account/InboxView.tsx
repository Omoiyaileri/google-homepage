"use client";

import { useState } from "react";
import { EnvelopeOpen, EnvelopeSimple, Gift, Info, Trash, Trophy, Wallet } from "@phosphor-icons/react";
import { AccountHeader, EmptyState, useAccountUser } from "./AccountShell";
import { Button } from "@/components/ui/Button";
import { deleteMessage, markAllRead, markRead } from "@/lib/demo/api";
import { fmtDateTime } from "@/lib/format";
import type { Message } from "@/lib/demo/types";

const icons = { info: Info, win: Trophy, bonus: Gift, wallet: Wallet };

export function InboxView() {
  const user = useAccountUser();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = user.inbox.find((m) => m.id === openId) ?? null;

  function select(m: Message) {
    setOpenId(m.id === openId ? null : m.id);
    if (!m.read) markRead(m.id);
  }

  return (
    <>
      <AccountHeader
        title={`Inbox${user.unread ? ` (${user.unread})` : ""}`}
        sub="Wins, wallet updates and news from Turn By Turn."
        action={
          user.unread > 0 ? (
            <Button variant="outline" size="sm" onClick={() => markAllRead()}>
              Mark all as read
            </Button>
          ) : undefined
        }
      />
      {user.inbox.length === 0 ? (
        <EmptyState title="Your inbox is empty" body="Messages about your tickets and wallet will show up here." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <ul className="overflow-hidden rounded-2xl bg-white shadow-card" aria-label="Messages">
            {user.inbox.map((m) => {
              const Icon = icons[m.kind];
              const active = m.id === openId;
              return (
                <li key={m.id} className="border-b border-ink-300/50 last:border-0">
                  <button
                    type="button"
                    onClick={() => select(m)}
                    aria-expanded={active}
                    className={`flex w-full items-start gap-3 px-4 py-4 text-left transition-colors ${active ? "bg-green-wash/30" : "hover:bg-paper"}`}
                  >
                    <span className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full ${m.read ? "bg-paper text-ink-600" : "bg-green-deep text-white"}`}>
                      <Icon weight="fill" className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate ${m.read ? "font-medium" : "font-bold"}`}>{m.title}</span>
                      <span className="block text-sm text-ink-600">{fmtDateTime(m.at)}</span>
                    </span>
                    {!m.read && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-green-core" aria-label="Unread" />}
                  </button>
                  {/* Inline body on small screens */}
                  {active && (
                    <div className="px-4 pb-4 lg:hidden">
                      <p className="text-ink-700">{m.body}</p>
                      <MessageActions m={m} onDeleted={() => setOpenId(null)} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="hidden lg:block">
            {open ? (
              <article className="sticky top-24 rounded-2xl bg-white p-6 shadow-card">
                <p className="text-sm text-ink-600">{fmtDateTime(open.at)}</p>
                <h2 className="mt-1 text-2xl">{open.title}</h2>
                <p className="mt-4 text-ink-700">{open.body}</p>
                <MessageActions m={open} onDeleted={() => setOpenId(null)} />
              </article>
            ) : (
              <div className="grid h-full min-h-64 place-items-center rounded-2xl border-2 border-dashed border-ink-300 text-ink-600">
                <p className="flex items-center gap-2">
                  <EnvelopeSimple className="size-5" aria-hidden /> Select a message to read it
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function MessageActions({ m, onDeleted }: { m: Message; onDeleted: () => void }) {
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <Button variant="ghost" size="sm" onClick={() => markRead(m.id, !m.read)}>
        <EnvelopeOpen className="size-4" aria-hidden /> Mark as {m.read ? "unread" : "read"}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-void hover:bg-void-bg"
        onClick={() => {
          deleteMessage(m.id);
          onDeleted();
        }}
      >
        <Trash className="size-4" aria-hidden /> Delete
      </Button>
    </div>
  );
}
