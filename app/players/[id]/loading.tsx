// Shown while a player profile loads: the cover's outline (photo, name,
// score) and the cards under it, so the page doesn't sit blank on a slow API.
import { LoadingPage, Skeleton, SkeletonHeading, SkeletonRows } from '@/components/biq/Skeleton';

export default function Loading() {
  return (
    <LoadingPage label="Loading player profile">
      <section style={{ padding: '56px 0 40px' }}>
        <Skeleton width={280} height={10} />
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 40, marginTop: 28 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
            <Skeleton width={132} height={132} radius={12} />
            <div>
              <Skeleton width="min(420px, 50vw)" height={56} />
              <Skeleton width={220} height={14} style={{ marginTop: 14 }} />
            </div>
          </div>
          <div style={{ display: 'grid', justifyItems: 'end', gap: 12 }}>
            <Skeleton width={80} height={10} />
            <Skeleton width={220} height={96} />
            <Skeleton width={300} height={3} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginTop: 40 }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={150} radius={8} />
          ))}
        </div>
      </section>
      <SkeletonHeading />
      <SkeletonRows rows={6} photo={false} />
    </LoadingPage>
  );
}
