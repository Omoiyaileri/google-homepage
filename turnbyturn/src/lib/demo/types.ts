import type { Line, LineOutcome } from "../games";

export type TxType = "deposit" | "withdrawal" | "wager" | "winning" | "bonus" | "refund";
export type TxStatus = "completed" | "pending" | "failed";

export interface Tx {
  id: string;
  at: number;
  type: TxType;
  /** Always positive; `dir` says which way it moved. */
  amount: number;
  dir: "cr" | "dr";
  /** Cash balance after this transaction. */
  balance: number;
  ref: string;
  note: string;
  status: TxStatus;
  /** Pending withdrawals complete at this time. */
  completesAt?: number;
}

export type TicketStatus = "pending" | "won" | "lost";

export interface Ticket {
  /** e.g. 0047-ZK */
  id: string;
  gameSlug: string;
  drawNo: number;
  lines: Line[];
  total: number;
  placedAt: number;
  status: TicketStatus;
  outcomes?: LineOutcome[];
  winnings?: number;
  settledAt?: number;
}

export interface Bonus {
  id: string;
  name: string;
  amount: number;
  wagerTarget: number;
  wagered: number;
  status: "active" | "released" | "expired";
  grantedAt: number;
  expiresAt: number;
  releasedAt?: number;
}

export interface Message {
  id: string;
  at: number;
  kind: "info" | "win" | "bonus" | "wallet";
  title: string;
  body: string;
  read: boolean;
}

export interface Referral {
  name: string;
  at: number;
  rewarded: boolean;
}

export interface Limits {
  /** Max deposits per Lagos calendar day, in naira. */
  dailyDeposit: number | null;
  /** Account paused (no deposits or tickets) until this time. */
  breakUntil: number | null;
}

export interface BankAccount {
  bank: string;
  accountNumber: string;
  accountName: string;
}

export interface UserRecord {
  playerId: number;
  /** 10-digit national number, without the leading 0. */
  phone: string;
  /** Demo-only hash. A real backend owns authentication. */
  passwordHash: string;
  firstName: string;
  lastName: string;
  email: string;
  dob: string;
  state: string;
  createdAt: number;
  cash: number;
  bonus: Bonus | null;
  firstDepositAt: number | null;
  transactions: Tx[];
  tickets: Ticket[];
  inbox: Message[];
  referralCode: string;
  referredBy: string | null;
  referrals: Referral[];
  limits: Limits;
  bankAccount: BankAccount | null;
}

export interface DemoState {
  version: number;
  users: Record<string, UserRecord>;
  sessionPhone: string | null;
  nextPlayerId: number;
  ticketSeq: number;
  txSeq: number;
  npflWaitlist: string[];
}

export interface PublicUser extends Omit<UserRecord, "passwordHash"> {
  unread: number;
  withdrawable: number;
}
