import Link from 'next/link';
import { DocPage } from '@/components/biq/DocPage';
import { PAGES } from '@/lib/meta';
import { CONTACT_EMAIL, LEGAL_UPDATED, pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({ ...PAGES.privacy, path: '/privacy' });

export default function PrivacyPage() {
  return (
    <DocPage
      eyebrow="Legal"
      title="Privacy policy"
      intro="BIQ has no accounts, no ads and no tracking cookies. If you accept analytics, visits are counted without cookies. If you email, your address is used to reply."
      updated={LEGAL_UPDATED}
    >
      <h2>What BIQ collects</h2>
      <ul>
        <li>
          <strong>Analytics, only if you accept.</strong> Umami counts page views: the page, the site that sent you,
          your browser, operating system, device type and country. The country comes from your IP address,
          which Umami doesn&apos;t store. It also counts a few actions: which player or team you picked from
          search (not what you typed), clicks on the main buttons, and clicks on links to other sites. Vercel
          Speed Insights measures how fast the home page and leaderboard load on your device. Neither one
          sets cookies.
        </li>
        <li>
          <strong>Your choice.</strong> Accept or reject is saved in your browser&apos;s local storage (as
          &ldquo;biq-consent&rdquo;), not in a cookie. Change it any time with &ldquo;Privacy choices&rdquo; at the
          bottom of every page.
        </li>
        <li>
          <strong>Server logs.</strong> The hosts that run BIQ keep standard request logs (IP address, browser, the
          address requested and the time) to keep the service running and secure. Search terms are sent to the
          BIQ API to find matches, so they can appear in those logs.
        </li>
        <li>
          <strong>Email.</strong> If you write to BIQ, your address and message are kept in that inbox and used
          only to reply.
        </li>
      </ul>

      <h2>What BIQ doesn&apos;t do</h2>
      <p>
        BIQ doesn&apos;t sell or share personal information, show ads, build profiles of visitors or use cookies
        to track you.
      </p>

      <h2>Where the stats come from</h2>
      <p>
        Player and team stats come from the pbpstats API and NBA.com&apos;s stats service (through the open-source
        nba_api library). Award voting comes from Basketball-Reference. Player headshots come from the NBA&apos;s
        image servers, fetched and resized by BIQ&apos;s host, so your browser doesn&apos;t contact them. Fonts are served
        from BIQ&apos;s own host. BIQ shows no betting odds and uses no odds provider.
      </p>

      <h2>Services BIQ uses</h2>
      <ul>
        <li>Vercel hosts the website and runs Speed Insights.</li>
        <li>Render hosts the BIQ API.</li>
        <li>Supabase holds the NBA stats database. It stores no information about visitors.</li>
        <li>Umami counts visits, if you accept.</li>
      </ul>

      <h2>Other sites</h2>
      <p>
        Links to other sites, including HoopCoach and the data sources above, lead to services with their own
        privacy policies.
      </p>

      <h2>Children</h2>
      <p>BIQ isn&apos;t aimed at children under 13 and doesn&apos;t knowingly collect information about them.</p>

      <h2>Requests and questions</h2>
      <p>
        To ask what BIQ holds about you (in practice, only emails you&apos;ve sent) or to have it deleted, write to{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. More ways to reach BIQ are on the{' '}
        <Link href="/contact">contact page</Link>.
      </p>

      <h2>Changes</h2>
      <p>If this policy changes, the date at the top changes with it.</p>
    </DocPage>
  );
}
