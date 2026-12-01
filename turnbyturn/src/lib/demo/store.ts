"use client";

import { useSyncExternalStore } from "react";
import { emptyState, seedDemo, settleUser, STATE_VERSION } from "./engine";
import type { DemoState, PublicUser, UserRecord } from "./types";

const STORAGE_KEY = "tbt-demo-state";

let state: DemoState | null = null;
const listeners = new Set<() => void>();

function load(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed && parsed.version === STATE_VERSION && parsed.users) return parsed;
    }
  } catch {
    // Storage blocked or corrupt: fall through to a fresh seed.
  }
  const seeded = seedDemo(Date.now());
  persist(seeded);
  return seeded;
}

function persist(next: DemoState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode or quota: the demo keeps working in memory for this tab.
  }
}

function getSnapshot(): DemoState {
  if (!state) state = load();
  return state;
}

function getServerSnapshot(): DemoState | null {
  return null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    state = load();
    listeners.forEach((l) => l());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Apply a change to a draft copy, then save and notify subscribers. */
export function mutate<T>(fn: (draft: DemoState) => T): T {
  const draft = structuredClone(getSnapshot());
  const result = fn(draft);
  state = draft;
  persist(draft);
  listeners.forEach((l) => l());
  return result;
}

export function readState(): DemoState {
  return getSnapshot();
}

export function sessionUser(s: DemoState): UserRecord | null {
  return s.sessionPhone ? (s.users[s.sessionPhone] ?? null) : null;
}

/** Settle due draws and withdrawals for the signed-in player. */
export function syncNow(now = Date.now()) {
  const s = getSnapshot();
  const u = sessionUser(s);
  if (!u) return;
  // Only write when something actually changed.
  const probe = structuredClone(s);
  const pu = sessionUser(probe)!;
  if (settleUser(probe, pu, now)) {
    state = probe;
    persist(probe);
    listeners.forEach((l) => l());
  }
}

export function resetDemo() {
  state = seedDemo(Date.now());
  persist(state);
  listeners.forEach((l) => l());
}

export function clearAll() {
  state = emptyState();
  persist(state);
  listeners.forEach((l) => l());
}

function toPublic(u: UserRecord): PublicUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = u;
  return { ...rest, unread: u.inbox.filter((m) => !m.read).length, withdrawable: Math.max(0, u.cash) };
}

const publicCache = new WeakMap<UserRecord, PublicUser>();

/**
 * Demo state for components. `ready` is false during server rendering and the first
 * client render, so pages can show a placeholder instead of the wrong signed-out state.
 */
export function useDemo() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const record = s ? sessionUser(s) : null;
  let user: PublicUser | null = null;
  if (record) {
    user = publicCache.get(record) ?? toPublic(record);
    publicCache.set(record, user);
  }
  return { ready: s !== null, state: s, user };
}
