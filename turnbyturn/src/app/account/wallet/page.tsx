import type { Metadata } from "next";
import { WalletView } from "@/components/account/WalletView";

export const metadata: Metadata = { title: "My wallet" };

export default function Page() {
  return <WalletView />;
}
