import type { Metadata } from "next";
import { BonusView } from "@/components/account/BonusView";

export const metadata: Metadata = { title: "My bonus" };

export default function Page() {
  return <BonusView />;
}
