import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container-tbt grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="font-display text-7xl font-bold text-green-deep">404</p>
        <h1 className="mt-4 text-3xl">This turn doesn&apos;t exist</h1>
        <p className="mt-2 text-ink-700">The page you&apos;re looking for has moved or never existed.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">Go home</ButtonLink>
          <ButtonLink href="/lottery" variant="outline">
            Play lottery
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
