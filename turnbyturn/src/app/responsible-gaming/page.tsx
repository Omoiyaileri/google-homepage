import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/content/LegalPage";

export const metadata: Metadata = { title: "Responsible gaming" };

export default function ResponsibleGamingPage() {
  return (
    <LegalPage title="Responsible gaming" slug="responsible-gaming" sub="Play for fun. Stay in control. Help is here if you need it.">
      <p>
        Turn By Turn is built on fairness: same odds for everybody, a receipt for every ticket. Fair play also means playing within your limits. Lottery should be a bit of
        fun, never a way to make money or solve money problems.
      </p>

      <h2>18+ only</h2>
      <p>You must be 18 or older to play. We verify age at registration and may ask for ID at any time. Accounts opened by under-18s are closed and stakes returned.</p>

      <h2>Tips for staying in control</h2>
      <ul>
        <li>Decide how much you can afford to spend before you play, and stick to it.</li>
        <li>Never chase losses or borrow money to play.</li>
        <li>Don&apos;t play when you&apos;re upset, stressed or have been drinking.</li>
        <li>Balance play with other activities, and take regular breaks.</li>
      </ul>

      <h2>Tools in your account</h2>
      <ul>
        <li>
          <strong>Daily deposit limit:</strong> cap how much you can deposit each day.
        </li>
        <li>
          <strong>Take a break:</strong> pause deposits and ticket purchases for 24 hours, 7 days or 30 days.
        </li>
        <li>
          <strong>Self-exclusion:</strong> for longer periods (6 months or more), contact support and we&apos;ll close your account for the period you choose.
        </li>
      </ul>
      <p>
        Set limits any time in <Link href="/account/limits">Play limits</Link>.
      </p>

      <h2>Is gambling becoming a problem?</h2>
      <p>Ask yourself:</p>
      <ul>
        <li>Do you spend more time or money on gambling than you meant to?</li>
        <li>Have you hidden your gambling from family or friends?</li>
        <li>Do you gamble to win back money you&apos;ve lost?</li>
        <li>Has gambling caused arguments, debt or missed work?</li>
      </ul>
      <p>If you answered yes to any of these, consider taking a break and talking to someone.</p>

      <h2>Free, confidential support</h2>
      <ul>
        <li>[Support organisation name] — [phone number], [website]</li>
        <li>[Counselling service name] — [phone number], [website]</li>
        <li>
          Turn By Turn support — <a href="mailto:support@turnbyturn.fun">support@turnbyturn.fun</a>
        </li>
      </ul>

      <h2>Protecting children</h2>
      <p>Keep your login details private and don&apos;t let anyone under 18 use your account or device to play. Parental control software can block gambling sites.</p>
    </LegalPage>
  );
}
