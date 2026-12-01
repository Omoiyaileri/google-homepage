import type { Metadata } from "next";
import { TransactionsView } from "@/components/account/TransactionsView";

export const metadata: Metadata = { title: "My transactions" };

export default function Page() {
  return <TransactionsView />;
}
