import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/content/LegalPage";

export const metadata: Metadata = { title: "Terms & conditions" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms & conditions" slug="terms" sub="The rules for using Turn By Turn.">
      <p>
        These terms apply to your use of the Turn By Turn website and services, operated by [Operator legal name] (RC [number]), whose registered office is at [address]
        (&quot;Turn By Turn&quot;, &quot;we&quot;, &quot;us&quot;). [Operator legal name] is licensed by [regulator name] under licence no. [licence number].
      </p>

      <h2>1. Your account</h2>
      <ul>
        <li>You must be 18 or older and resident in Nigeria to open an account.</li>
        <li>You may hold one account only. The details you give us must be true and up to date.</li>
        <li>Keep your password private. You&apos;re responsible for activity on your account.</li>
        <li>We may ask you to verify your identity, age and address, including before paying a withdrawal.</li>
      </ul>

      <h2>2. Deposits and withdrawals</h2>
      <ul>
        <li>Deposits must come from payment methods in your own name.</li>
        <li>Withdrawals are paid to a bank account in your name. We may refuse or delay a withdrawal while we complete checks.</li>
        <li>Your account is not a bank account and does not earn interest.</li>
      </ul>

      <h2>3. Tickets and draws</h2>
      <ul>
        <li>A ticket is accepted once it has a ticket number and draw ID and the stake has been taken from your balance.</li>
        <li>Tickets can&apos;t be cancelled after purchase.</li>
        <li>Each game is governed by its game rules and prize table, published on the game page and in <Link href="/how-to-play">How to play</Link>.</li>
        <li>The official result of each draw is the result published by us. If there is a conflict between a display and the official result, the official result applies.</li>
      </ul>

      <h2>4. Bonuses and promotions</h2>
      <p>Each promotion has its own terms, shown on the <Link href="/promotions">Promotions</Link> page. Bonus abuse can lead to removal of bonuses and account closure.</p>

      <h2>5. Responsible gaming</h2>
      <p>
        You can set deposit limits, take a break or self-exclude at any time. See <Link href="/responsible-gaming">Responsible gaming</Link>.
      </p>

      <h2>6. Closing your account</h2>
      <p>You can close your account by contacting support. We may suspend or close accounts that breach these terms. Any remaining cash balance will be returned to you, less any amounts owed.</p>

      <h2>7. Liability</h2>
      <p>[To be drafted by counsel: limitation of liability, service interruptions, void bets and errors.]</p>

      <h2>8. Complaints and governing law</h2>
      <p>Send complaints to support@turnbyturn.fun. These terms are governed by the laws of the Federal Republic of Nigeria. [Dispute resolution clause to be confirmed.]</p>
    </LegalPage>
  );
}
