import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { VerifyView } from "@/components/content/VerifyView";

export const metadata: Metadata = { title: "Verify a ticket or draw" };

export default function VerifyPage() {
  return (
    <>
      <PageHero
        title="Verify"
        sub="Check any ticket or draw yourself. Enter the ID from your receipt, or scan its QR code."
        crumbs={[{ href: "/verify", label: "Verify" }]}
        patternId="hero-verify"
      />
      <section className="container-tbt py-10">
        <Suspense fallback={<div className="mx-auto h-40 max-w-3xl animate-pulse rounded-2xl bg-white" />}>
          <VerifyView />
        </Suspense>
      </section>
    </>
  );
}
