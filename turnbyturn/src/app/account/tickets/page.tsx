import type { Metadata } from "next";
import { TicketsView } from "@/components/account/TicketsView";

export const metadata: Metadata = { title: "My tickets" };

export default function Page() {
  return <TicketsView />;
}
