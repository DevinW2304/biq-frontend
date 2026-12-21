// Shown while a comparison loads: the two player cards side by side.
import { LoadingPage, Skeleton, SkeletonPageHead } from '@/components/biq/Skeleton';

export default function Loading() {
  return (
    <LoadingPage label="Loading the comparison">
      <SkeletonPageHead title="min(460px, 80vw)" lines={1} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, paddingBottom: 88 }}>
        {[0, 1].map((i) => (
          <div key={i} className="biq-card" style={{ padding: 28 }}>
            <Skeleton width={70} height={10} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, margin: '18px 0 24px' }}>
              <Skeleton width={80} height={80} radius={10} />
              <Skeleton width="55%" height={28} />
            </div>
            <Skeleton width={160} height={64} />
            <Skeleton height={3} style={{ marginTop: 12 }} />
            <Skeleton height={90} radius={8} style={{ marginTop: 28 }} />
          </div>
        ))}
      </div>
    </LoadingPage>
  );
}
