import type { Metadata } from "next";
import { LegalPage } from "@/components/content/LegalPage";

export const metadata: Metadata = { title: "Cookie policy" };

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie policy" slug="cookies" sub="How Turn By Turn uses cookies and similar storage.">
      <p>Cookies are small files stored by your browser. We use them, and similar browser storage, to keep the site working and secure.</p>

      <h2>Strictly necessary</h2>
      <p>Keep you logged in, remember what&apos;s in your bet slip and protect against fraud. The site can&apos;t work without these.</p>

      <h2>Preferences</h2>
      <p>Remember choices such as filters and dismissed messages.</p>

      <h2>Analytics</h2>
      <p>[If used: name the analytics provider and what it measures. Only set with your consent.]</p>

      <h2>This demo</h2>
      <p>This demo build stores its simulated accounts, balances and tickets in your browser&apos;s local storage. Use &quot;Reset demo&quot; at the top of the page to clear it.</p>

      <h2>Managing cookies</h2>
      <p>You can block or delete cookies in your browser settings. Blocking strictly necessary cookies will stop you logging in.</p>
    </LegalPage>
  );
}
