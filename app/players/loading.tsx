// Shown while the player index or a name search loads: the head, the search
// box and the rows.
import { LoadingPage, Skeleton, SkeletonPageHead, SkeletonRows } from '@/components/biq/Skeleton';

export default function Loading() {
  return (
    <LoadingPage label="Loading players">
      <SkeletonPageHead lines={1}>
        <Skeleton width="min(460px, 100%)" height={44} radius={8} style={{ marginTop: 20 }} />
      </SkeletonPageHead>
      <SkeletonRows rows={12} />
    </LoadingPage>
  );
}
