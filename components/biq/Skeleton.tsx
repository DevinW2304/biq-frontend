// Skeleton: placeholder blocks shaped like the page that is loading, so a
// slow API start shows the page's outline instead of a blank screen.
// Adapted from the shadcn/ui skeleton (registry item @shadcn/skeleton) onto
// the COURT PAPER panel tone, without its pulse (the kit adds no animation).
// Static, so it renders on the server.

import type { CSSProperties, ReactNode } from 'react';

export function Skeleton({
  width = '100%',
  height = 14,
  radius,
  style,
}: {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  radius?: CSSProperties['borderRadius'];
  style?: CSSProperties;
}) {
  return <span aria-hidden="true" className="biq-skeleton" style={{ width, height, borderRadius: radius, ...style }} />;
}

/** The page frame every loading screen shares, announced to screen readers. */
// At least a screen tall. A shorter skeleton clips the old page's scroll
// position to near the top, Next then skips its scroll-to-top, and the browser
// carries that position into the loaded page: a player opened from far down the
// leaderboard landed halfway down the profile.
export function LoadingPage({ label, children }: { label: string; children: ReactNode }) {
  return (
    <main
      className="biq-page"
      aria-busy="true"
      style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', minHeight: '100vh' }}
    >
      <p className="biq-sr-only" role="status">
        {label}
      </p>
      {children}
    </main>
  );
}

/** A page's head, shaped like .biq-page-head: eyebrow, title, intro lines. */
export function SkeletonPageHead({
  title = 'min(420px, 70vw)',
  lines = 2,
  children,
}: {
  title?: CSSProperties['width'];
  lines?: number;
  children?: ReactNode;
}) {
  return (
    <section className="biq-page-head">
      <Skeleton width={120} height={11} />
      <Skeleton width={title} height={44} style={{ marginTop: 12 }} />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? 'min(420px, 70%)' : 'min(620px, 100%)'} height={15} style={{ marginTop: i ? 10 : 16 }} />
      ))}
      {children}
    </section>
  );
}

/** Rows of a ledger, shaped like .biq-ledger-link: rank, photo, name, score. */
export function SkeletonRows({ rows = 8, photo = true }: { rows?: number; photo?: boolean }) {
  return (
    <div style={{ marginTop: 16, borderTop: '1px solid var(--line)' }}>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px', borderBottom: '1px solid var(--line)' }}
        >
          <Skeleton width={22} height={12} />
          {photo ? <Skeleton width={40} height={40} radius={8} /> : null}
          <Skeleton width={`${28 + ((i * 17) % 24)}%`} height={15} />
          <span style={{ flex: 1 }} />
          <Skeleton width={64} height={18} />
        </div>
      ))}
    </div>
  );
}

/** A section heading, shaped like SectionHeader: a rule, then the title. */
export function SkeletonHeading() {
  return (
    <div className="biq-section-head" style={{ marginTop: 40 }}>
      <Skeleton width={220} height={22} />
    </div>
  );
}
