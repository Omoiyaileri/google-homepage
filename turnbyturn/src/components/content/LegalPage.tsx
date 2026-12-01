import type { ReactNode } from "react";
import { WarningCircle } from "@phosphor-icons/react/ssr";
import { PageHero } from "@/components/layout/PageHero";

export function LegalPage({ title, slug, sub, children, draft = true }: { title: string; slug: string; sub?: string; children: ReactNode; draft?: boolean }) {
  return (
    <>
      <PageHero title={title} sub={sub} crumbs={[{ href: `/${slug}`, label: title }]} patternId={`legal-${slug}`} />
      <div className="container-tbt py-12">
        <article className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-card sm:p-10">
          {draft && (
            <p className="mb-8 flex gap-3 rounded-xl bg-pending-bg px-4 py-3 text-sm font-medium text-pending">
              <WarningCircle weight="fill" className="mt-0.5 size-5 shrink-0" aria-hidden />
              Draft for the demo. Have your legal team review and replace this text, and fill in the bracketed details, before launch.
            </p>
          )}
          <div className="space-y-4 text-ink-700 [&_a]:font-semibold [&_a]:text-green-deep [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:text-ink-900 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
            {children}
          </div>
        </article>
      </div>
    </>
  );
}
