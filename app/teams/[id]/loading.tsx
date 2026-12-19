// Shown while a team page loads: the cover, the team read and the roster rows.
import { LoadingPage, Skeleton, SkeletonHeading, SkeletonRows } from '@/components/biq/Skeleton';

export default function Loading() {
  return (
    <LoadingPage label="Loading team">
      <section style={{ padding: '56px 0 40px' }}>
        <Skeleton width={240} height={10} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 28 }}>
          <Skeleton width={128} height={128} radius={12} />
          <div>
            <Skeleton width="min(480px, 55vw)" height={60} />
            <Skeleton width={160} height={14} style={{ marginTop: 14 }} />
          </div>
        </div>
        <Skeleton width="min(860px, 100%)" height={120} radius={8} style={{ marginTop: 32 }} />
      </section>
      <SkeletonHeading />
      <SkeletonRows rows={10} />
    </LoadingPage>
  );
}
