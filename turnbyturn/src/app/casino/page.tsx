import type { Metadata } from "next";
import { CasinoLobby } from "@/components/casino/CasinoLobby";
import { JackpotReel } from "@/components/casino/JackpotReel";

export const metadata: Metadata = { title: "Casino" };

export default function CasinoPage() {
  return (
    <>
      <h1 className="sr-only">Casino</h1>
      <CasinoLobby />
      <div className="bg-white">
        <JackpotReel compact />
      </div>
    </>
  );
}
