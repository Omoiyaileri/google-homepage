export const MAIN_NAV = [
  { href: "/lottery", label: "Lottery" },
  { href: "/results", label: "Results" },
  { href: "/npfl", label: "NPFL Betting", soon: true },
  { href: "/promotions", label: "Promotions" },
  { href: "/how-to-play", label: "How to play" },
] as const;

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
