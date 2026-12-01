import type { Metadata } from "next";
import { LegalPage } from "@/components/content/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" slug="privacy" sub="What we collect, why, and your rights.">
      <p>
        [Operator legal name] is the data controller for personal data collected through Turn By Turn. We process personal data in line with the Nigeria Data Protection
        Act 2023 and related regulations.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Account details: name, mobile number, email, date of birth and state.</li>
        <li>Verification data: ID documents and checks needed to confirm your age and identity.</li>
        <li>Transaction data: deposits, withdrawals, tickets, winnings and bonuses.</li>
        <li>Technical data: device, browser and log information used to keep the service secure.</li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To run your account, sell tickets and pay winnings.</li>
        <li>To meet legal duties, including age checks, anti-money-laundering checks and regulatory reporting.</li>
        <li>To protect players, including responsible gaming tools and fraud prevention.</li>
        <li>To send you service messages and, if you agree, offers. You can opt out of marketing at any time.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>Payment providers, identity verification services, our regulator and law enforcement where the law requires. We don&apos;t sell your personal data.</p>

      <h2>How long we keep it</h2>
      <p>[Retention periods to be confirmed with counsel and the regulator&apos;s record-keeping rules.]</p>

      <h2>Your rights</h2>
      <p>You can ask to access, correct or delete your data, object to some uses, or withdraw consent. Email support@turnbyturn.fun. You can also complain to the Nigeria Data Protection Commission.</p>

      <h2>Contact</h2>
      <p>Data protection officer: [name], [email].</p>
    </LegalPage>
  );
}
