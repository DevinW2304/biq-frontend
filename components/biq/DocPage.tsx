// The frame for the site's text pages (privacy, terms, contact): the usual
// page head, then readable prose. Sections are plain h2 + paragraphs.
import type { ReactNode } from 'react';
import { formatLongDate } from '@/lib/format';

export function DocPage({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  /** YYYY-MM-DD, printed as "Last updated December 20, 2026". */
  updated?: string;
  children: ReactNode;
}) {
  return (
    <main className="biq-page" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 72px' }}>
      <section className="biq-page-head">
        <p className="biq-eyebrow">{eyebrow}</p>
        <h1 className="biq-display biq-hero-size">{title}</h1>
        <p style={{ marginTop: 12, maxWidth: '62ch', fontSize: 16, lineHeight: 1.65, color: 'var(--ink-2)' }}>{intro}</p>
        {updated ? (
          <p className="biq-mono" style={{ marginTop: 12 }}>
            Last updated {formatLongDate(updated)}
          </p>
        ) : null}
      </section>
      <div className="biq-prose">{children}</div>
    </main>
  );
}
