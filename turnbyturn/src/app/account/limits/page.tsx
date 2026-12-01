import type { Metadata } from "next";
import { LimitsView } from "@/components/account/LimitsView";

export const metadata: Metadata = { title: "Play limits" };

export default function Page() {
  return <LimitsView />;
}
