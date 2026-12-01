"use client";

import { ChartLineUp, EnvelopeSimple, Gift, HandCoins, Receipt, ShieldCheck, Ticket, UserCircle, Wallet } from "@phosphor-icons/react";
import type { AccountIcon as Name } from "./nav";

const map = {
  profile: UserCircle,
  tickets: Ticket,
  wallet: Wallet,
  transactions: Receipt,
  bonus: Gift,
  inbox: EnvelopeSimple,
  refer: HandCoins,
  limits: ShieldCheck,
  chart: ChartLineUp,
};

export function AccountIcon({ name, className = "size-5" }: { name: Name; className?: string }) {
  const Icon = map[name];
  return <Icon weight="fill" className={className} aria-hidden />;
}
