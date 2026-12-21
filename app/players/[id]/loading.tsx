// Shown while a player profile loads: the cover (photo, name, buttons and the
// score card beside them), the score cards and the first section.
import { LoadingPage, Skeleton, SkeletonHeading, SkeletonRows } from '@/components/biq/Skeleton';

export default function Loading() {
  return (
    <LoadingPage label="Loading player profile">
      <section style={{ padding: '32px 0 0' }}>
        <Skeleton width={200} height={11} />
        <div className="player-cover" style={{ marginTop: 18 }}>
          <div className="player-id">
            <Skeleton width={112} height={112} radius={8} />
            <div>
              <Skeleton width="min(380px, 60vw)" height={44} />
              <Skeleton width={200} height={15} style={{ marginTop: 10 }} />
              <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                <Skeleton width={170} height={42} radius={8} />
                <Skeleton width={110} height={42} radius={8} />
              </div>
            </div>
          </div>
          <Skeleton height={216} radius={12} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginTop: 24 }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={145} radius={8} />
          ))}
        </div>
      </section>
      <SkeletonHeading />
      <SkeletonRows rows={6} photo={false} />
    </LoadingPage>
  );
}
