"use client";

import { useEffect, useState } from "react";

/**
 * Current time, updated every `intervalMs`. Returns null until mounted so that server
 * prerendering never reads the clock (countdowns show a placeholder first).
 */
export function useNow(intervalMs = 1000): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
