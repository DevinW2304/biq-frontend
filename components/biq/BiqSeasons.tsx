// BiqSeasons: his BIQ season by season, oldest first, as a table with a gauge
// beside each score. Each season is scored against that season's rotation
// players. Static, so it renders on the server.

import { formatSigned, percentileLabel, signedColor } from '@/lib/format';
import type { BIQSeason } from '@/lib/types';
import { LowSampleMark, MeterBar } from './BiqKit';

export function BiqSeasons({ seasons }: { seasons: BIQSeason[] }) {
  return (
    <div className="biq-table-scroll" style={{ marginTop: 24, maxWidth: 760 }}>
      <table className="biq-table biq-table-fit" style={{ minWidth: 560 }}>
        <thead>
          <tr>
            <th scope="col">Season</th>
            <th scope="col">Team</th>
            <th scope="col" className="biq-col-num">GP</th>
            <th scope="col" className="biq-score-cell">BIQ</th>
            <th scope="col" className="biq-col-num">Change</th>
            <th scope="col" className="biq-col-num biq-hide-sm">Percentile</th>
          </tr>
        </thead>
        <tbody>
          {seasons.map((entry, i) => {
            const change = i > 0 ? entry.biqScore - seasons[i - 1].biqScore : null;
            const percentile = percentileLabel(entry.biqPercentile);
            return (
              <tr key={entry.season}>
                <th scope="row" className="biq-row-head">
                  {entry.season}
                </th>
                <td>{entry.team}</td>
                <td className="biq-col-num">{entry.gamesPlayed}</td>
                <td className="biq-score-cell">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      className="biq-num"
                      style={{ width: '3.5ch', fontWeight: 600, color: entry.lowSample ? 'var(--fog)' : 'var(--key)' }}
                    >
                      {entry.biqScore.toFixed(1)}
                    </span>
                    <span style={{ flex: 1, minWidth: 60 }}>
                      <MeterBar value={entry.biqScore} />
                    </span>
                    {entry.lowSample ? <LowSampleMark /> : null}
                  </span>
                </td>
                <td className="biq-col-num" style={{ color: change == null ? 'var(--fog)' : signedColor(change) }}>
                  {change == null ? '—' : formatSigned(change)}
                </td>
                <td className="biq-col-num biq-hide-sm">{percentile ? percentile.replace(' percentile', '') : '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
