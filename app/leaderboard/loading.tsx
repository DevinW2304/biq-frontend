// Shown while the leaderboard loads: its head, the view switch and the rows.
import { LoadingPage, Skeleton, SkeletonPageHead, SkeletonRows } from '@/components/biq/Skeleton';

export default function Loading() {
  return (
    <LoadingPage label="Loading the leaderboard">
      <SkeletonPageHead title="min(360px, 70vw)">
        <Skeleton width={300} height={14} style={{ marginTop: 18 }} />
      </SkeletonPageHead>
      <div className="biq-section-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Skeleton width={160} height={22} />
        <Skeleton width={220} height={40} radius={10} />
      </div>
      <SkeletonRows rows={12} />
    </LoadingPage>
  );
}
