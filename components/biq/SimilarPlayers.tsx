// SimilarPlayers: the rotation players whose BIQ components look most like
// this player's, closest first, each with a link to compare the two. Built
// on the shadcn/ui "item" list pattern (media, content, actions), in the
// COURT PAPER ledger style. Static, so it renders on the server.

import Link from 'next/link';
import { matchLabel } from '@/lib/format';
import type { SimilarPlayer } from '@/lib/types';
import { LowSampleMark } from './BiqKit';
import { SubjectPhoto } from './SubjectPhoto';

export function SimilarPlayers({ playerId, players }: { playerId: number; players: SimilarPlayer[] }) {
  return (
    <ul className="biq-similar">
      {players.map((match) => (
        <li key={match.id} className="biq-similar-item">
          <SubjectPhoto id={match.id} name={match.name} size={48} />
          <div style={{ minWidth: 0 }}>
            <Link href={`/players/${match.id}`} className="biq-link" style={{ color: 'var(--ink)', fontWeight: 600, fontSize: 15 }}>
              {match.name}
            </Link>
            <p className="biq-mono" style={{ marginTop: 4, fontSize: 10 }}>
              {match.team} · {matchLabel(match.difference)}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p className="biq-num" style={{ fontSize: 20, fontWeight: 600, color: match.biqLowSample ? 'var(--fog)' : 'var(--key)' }}>
              {match.biqScore.toFixed(1)}
            </p>
            <p className="biq-mono" style={{ marginTop: 2, fontSize: 9 }}>BIQ</p>
          </div>
          <div className="biq-similar-actions">
            {match.biqLowSample ? <LowSampleMark /> : null}
            <Link href={`/compare?a=${playerId}&b=${match.id}`} className="biq-link biq-mono" style={{ fontSize: 10 }}>
              Compare
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
