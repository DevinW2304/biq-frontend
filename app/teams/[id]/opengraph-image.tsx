import { fetchCachedJSON } from '@/lib/api';
import { joinMeta } from '@/lib/format';
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '@/lib/og';
import type { TeamProfile } from '@/lib/types';

export const alt = 'BIQ team dashboard';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 300;

export default async function Image({ params }: { params: { id: string } }) {
  try {
    const team = await fetchCachedJSON<TeamProfile>(`/api/teams/${params.id}`, 300);
    const stat = (label: string) => team.stats.find((card) => card.label === label)?.value;
    const net = stat('Net Rating');
    return await ogCard({
      eyebrow: joinMeta('BIQ team dashboard', team.season),
      title: team.name,
      meta: joinMeta(stat('Record'), net ? `Net rating ${net.startsWith('-') ? net : `+${net}`}` : null, team.conference),
    });
  } catch {
    // A share preview should never be a broken image; fall back to the brand card.
    return ogCard({ eyebrow: 'BIQ team dashboard', title: 'One number for what a player is worth.' });
  }
}
