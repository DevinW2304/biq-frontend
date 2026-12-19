// Shown while the leaderboard loads: its heading and ranked rows.
import { LoadingPage, Skeleton, SkeletonRows } from '@/components/biq/Skeleton';

export default function Loading() {
  return (
    <LoadingPage label="Loading the leaderboard">
      <section style={{ padding: '56px 0 24px' }}>
        <Skeleton width={200} height={10} />
        <Skeleton width="min(520px, 80vw)" height={60} style={{ marginTop: 14 }} />
        <Skeleton width="min(560px, 90vw)" height={14} style={{ marginTop: 18 }} />
      </section>
      <SkeletonRows rows={12} />
    </LoadingPage>
  );
}
