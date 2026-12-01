import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ResultsTabs } from "@/components/lottery/ResultsTabs";
import { LatestResults } from "@/components/home/HomeSections";

export const metadata: Metadata = { title: "Results" };

export default function ResultsPage() {
  return (
    <>
      <PageHero title="Results" sub="Every draw, published as soon as it closes. Pick a game to see its full history." crumbs={[{ href: "/results", label: "Results" }]} />
      <ResultsTabs />
      <LatestResults />
    </>
  );
}
