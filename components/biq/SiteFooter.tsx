import Link from 'next/link';
import { fetchSeasonInfo } from '@/lib/api';
import { formatShortDate } from '@/lib/format';
import { PrivacyChoicesButton } from '@/components/ConsentBanner';

const LINKS = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/contact', label: 'Contact' },
];

// Global footer: how current the numbers are, so no one has to guess whether
// last night is in them, then the policy and contact links.
export async function SiteFooter() {
  const info = await fetchSeasonInfo();
  const season = info?.season ?? null;
  const dataThrough = formatShortDate(info?.dataThrough);

  return (
    <footer className="biq-footer">
      <div className="biq-footer-inner">
        <span>
          BIQ, the Basketball Intelligence Quotient.{season ? ` ${season} season.` : ''}
        </span>
        <span>
          {dataThrough ? `Games through ${dataThrough}. ` : ''}All evaluations are current-season only.
        </span>
      </div>
      <nav aria-label="Site policies" className="biq-footer-inner biq-footer-links">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="biq-footer-link">
            {link.label}
          </Link>
        ))}
        <PrivacyChoicesButton />
      </nav>
    </footer>
  );
}
