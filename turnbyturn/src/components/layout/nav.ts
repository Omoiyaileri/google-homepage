export type NavIcon = "lottery" | "casino" | "npfl" | "results" | "promotions" | "help";

export const MAIN_NAV: ReadonlyArray<{ href: string; label: string; icon: NavIcon; soon?: boolean }> = [
  { href: "/lottery", label: "Lottery", icon: "lottery" },
  { href: "/casino", label: "Casino", icon: "casino" },
  { href: "/npfl", label: "NPFL Betting", icon: "npfl", soon: true },
  { href: "/results", label: "Results", icon: "results" },
  { href: "/promotions", label: "Promotions", icon: "promotions" },
  { href: "/how-to-play", label: "How to play", icon: "help" },
];

export const ACCOUNT_NAV = [
  { href: "/account/profile", label: "My profile", icon: "profile" },
  { href: "/account/tickets", label: "My tickets", icon: "tickets" },
  { href: "/account/wallet", label: "My wallet", icon: "wallet" },
  { href: "/account/transactions", label: "My transactions", icon: "transactions" },
  { href: "/account/bonus", label: "My bonus", icon: "bonus" },
  { href: "/account/inbox", label: "Inbox", icon: "inbox" },
  { href: "/account/refer", label: "Refer a friend", icon: "refer" },
  { href: "/account/limits", label: "Play limits", icon: "limits" },
] as const;

export type AccountIcon = (typeof ACCOUNT_NAV)[number]["icon"];
