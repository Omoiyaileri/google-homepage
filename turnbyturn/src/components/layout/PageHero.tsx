import Link from "next/link";
import type { ReactNode } from "react";
import { CaretRight } from "@phosphor-icons/react/ssr";
import { RingPattern } from "@/components/brand/Patterns";

export function PageHero({
  title,
  sub,
  crumbs = [],
  children,
  patternId = "hero-rings",
}: {
  title: ReactNode;
  sub?: ReactNode;
  crumbs?: Array<{ href: string; label: string }>;
  children?: ReactNode;
  patternId?: string;
}) {
  return (
    <section className="bg-tbt-gradient relative isolate overflow-hidden text-white">
      <RingPattern id={patternId} className="absolute inset-0 -z-10 text-green-core" opacity={0.14} />
      <div className="container-tbt py-10 sm:py-12">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-3">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-white/85">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Home
                </Link>
              </li>
              {crumbs.map((c) => (
                <li key={c.href} className="flex items-center gap-1">
                  <CaretRight className="size-3.5" aria-hidden />
                  <Link href={c.href} className="hover:text-white hover:underline">
                    {c.label}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {sub && <div className="mt-3 max-w-2xl text-lg text-white/90">{sub}</div>}
        {children}
      </div>
    </section>
  );
}
