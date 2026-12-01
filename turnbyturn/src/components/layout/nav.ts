export type NavIcon = "lottery" | "casino" | "npfl" | "results" | "verify" | "promotions" | "help";

export const MAIN_NAV: ReadonlyArray<{ href: string; label: string; icon: NavIcon; soon?: boolean }> = [
  { href: "/lottery", label: "Lottery", icon: "lottery" },
  { href: "/casino", label: "Casino", icon: "casino" },
  { href: "/npfl", label: "NPFL Betting", icon: "npfl", soon: true },
  { href: "/results", label: "Results", icon: "results" },
  { href: "/verify", label: "Verify", icon: "verify" },
  { href: "/promotions", label: "Promotions", icon: "promotions" },
  { href: "/how-to-play", label: "How to play", icon: "help" },
];

export const ACCOUNT_NAV = [
  { href: "/account/profile", label: "My profile", short: "Profile", icon: "profile" },
  { href: "/account/tickets", label: "My tickets", short: "Tickets", icon: "tickets" },
  { href: "/account/wallet", label: "My wallet", short: "Wallet", icon: "wallet" },
  { href: "/account/transactions", label: "My transactions", short: "History", icon: "transactions" },
  { href: "/account/bonus", label: "My bonus", short: "Bonus", icon: "bonus" },
  { href: "/account/inbox", label: "Inbox", short: "Inbox", icon: "inbox" },
  { href: "/account/refer", label: "Refer a friend", short: "Refer", icon: "refer" },
  { href: "/account/limits", label: "Play limits", short: "Limits", icon: "limits" },
] as const;

export type AccountIcon = (typeof ACCOUNT_NAV)[number]["icon"];
