// Shown while a team page loads: badge and name, the team read, the rows.
import { LoadingPage, Skeleton, SkeletonHeading, SkeletonRows } from '@/components/biq/Skeleton';

export default function Loading() {
  return (
    <LoadingPage label="Loading team">
      <section style={{ padding: '32px 0 36px' }}>
        <Skeleton width={180} height={11} />
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, marginTop: 18 }}>
          <Skeleton width="clamp(72px, 9vw, 112px)" height="clamp(72px, 9vw, 112px)" radius={8} />
          <div>
            <Skeleton width="min(460px, 55vw)" height={44} />
            <Skeleton width={140} height={15} style={{ marginTop: 10 }} />
            <Skeleton width={110} height={42} radius={8} style={{ marginTop: 18 }} />
          </div>
        </div>
        <Skeleton width="min(860px, 100%)" height={122} radius={8} style={{ marginTop: 24 }} />
      </section>
      <SkeletonHeading />
      <SkeletonRows rows={10} />
    </LoadingPage>
  );
}
