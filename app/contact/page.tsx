import Link from 'next/link';
import { DocPage } from '@/components/biq/DocPage';
import { PAGES } from '@/lib/meta';
import { CONTACT_EMAIL, pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({ ...PAGES.contact, path: '/contact' });

export default function ContactPage() {
  return (
    <DocPage
      eyebrow="BIQ"
      title="Contact"
      intro="Questions, corrections and feedback all go to one inbox, read by the person who builds BIQ."
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <a href={`mailto:${CONTACT_EMAIL}`} className="biq-btn" data-umami-event="cta_click" data-umami-event-cta="contact_email">
          Email BIQ
        </a>
        <span className="biq-num" style={{ fontSize: 14, color: 'var(--ink-2)', overflowWrap: 'anywhere' }}>
          {CONTACT_EMAIL}
        </span>
      </div>

      <h2>What helps</h2>
      <ul>
        <li>
          <strong>A wrong number:</strong> the player or team, the stat, and the page you saw it on.
        </li>
        <li>
          <strong>How a rating was built:</strong> the player and what surprised you. The{' '}
          <Link href="/model">methodology page</Link> may already answer it.
        </li>
        <li>
          <strong>A privacy request:</strong> what you&apos;d like to see or have deleted. See the{' '}
          <Link href="/privacy">privacy policy</Link>.
        </li>
      </ul>

      <h2>Back to the numbers</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
        <Link href="/leaderboard" className="biq-btn-ghost">
          Leaderboard
        </Link>
        <Link href="/players" className="biq-btn-ghost">
          All players
        </Link>
      </div>
    </DocPage>
  );
}
