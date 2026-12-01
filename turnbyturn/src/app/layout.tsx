import type { Metadata, Viewport } from "next";
import "@fontsource-variable/syne";
import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AuthModals } from "@/components/auth/AuthModals";

export const metadata: Metadata = {
  title: {
    default: "Turn By Turn — Lottery, same odds for everybody",
    template: "%s · Turn By Turn",
  },
  description:
    "Play Turn By Turn draw games online in Nigeria. Every ticket gets a draw ID and a receipt, and every payout is traceable. 18+ only. Play responsibly.",
  applicationName: "Turn By Turn",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#003322",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Providers>
          <a
            href="#main"
            className="sr-only z-50 rounded-md bg-white px-4 py-2 font-semibold text-willow focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          <DemoBanner />
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <AuthModals />
        </Providers>
      </body>
    </html>
  );
}
