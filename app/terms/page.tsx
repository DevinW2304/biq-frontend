import Link from 'next/link';
import { DocPage } from '@/components/biq/DocPage';
import { PAGES } from '@/lib/meta';
import { CONTACT_EMAIL, LEGAL_UPDATED, pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({ ...PAGES.terms, path: '/terms' });

export default function TermsPage() {
  return (
    <DocPage
      eyebrow="Legal"
      title="Terms of use"
      intro="The short version: BIQ's numbers are for information and entertainment, they can be wrong, and they aren't betting advice."
      updated={LEGAL_UPDATED}
    >
      <h2>About BIQ</h2>
      <p>
        BIQ is an independent site. It isn&apos;t affiliated with, endorsed by or sponsored by the NBA, its teams or
        its players. Team and player names and headshots belong to their owners and are used only to identify
        them.
      </p>

      <h2>Information and entertainment only</h2>
      <p>
        BIQ scores, ranks, tiers and comparisons come from a statistical model. They are estimates and opinions,
        not facts. Nothing on BIQ is betting, financial or other professional advice, and it shouldn&apos;t be the
        basis for a wager.
      </p>

      <h2>Accuracy</h2>
      <p>
        The stats come from third-party sources and update once a day, so they can be late, incomplete or
        wrong, and the model changes as it&apos;s tested. Errors are corrected when they&apos;re found, but BIQ
        doesn&apos;t guarantee that any number is accurate or that the site is always available. If something
        looks wrong, please <Link href="/contact">report it</Link>.
      </p>

      <h2>Using the site</h2>
      <p>You&apos;re welcome to browse, search and share BIQ pages. Please don&apos;t:</p>
      <ul>
        <li>copy the data in bulk, or send automated requests that slow down the site or the API;</li>
        <li>present BIQ&apos;s ratings as official NBA statistics;</li>
        <li>try to break or get around the site&apos;s security.</li>
      </ul>

      <h2>Other sites</h2>
      <p>Links to other sites are there for convenience. BIQ isn&apos;t responsible for their content.</p>

      <h2>No warranty</h2>
      <p>
        BIQ is provided as is. As far as the law allows, BIQ isn&apos;t liable for any loss that comes from using the
        site or relying on its numbers.
      </p>

      <h2>Changes</h2>
      <p>
        These terms can change. The date at the top shows the latest version, and using the site after a
        change means you accept it.
      </p>

      <h2>Questions</h2>
      <p>
        Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </DocPage>
  );
}
