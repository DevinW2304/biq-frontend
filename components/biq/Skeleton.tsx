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

/** Rows of a table or ledger: a photo, a name and a number. */
export function SkeletonRows({ rows = 8, photo = true }: { rows?: number; photo?: boolean }) {
  return (
    <div style={{ marginTop: 24 }}>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--line)' }}
        >
          {photo ? <Skeleton width={36} height={36} radius={8} /> : null}
          <Skeleton width={`${28 + ((i * 17) % 24)}%`} height={14} />
          <span style={{ flex: 1 }} />
          <Skeleton width={56} height={14} />
        </div>
      ))}
    </div>
  );
}

/** A section heading: small label over a title. */
export function SkeletonHeading() {
  return (
    <div style={{ paddingTop: 40 }}>
      <Skeleton width={160} height={10} />
      <Skeleton width={260} height={28} style={{ marginTop: 12 }} />
    </div>
  );
}
