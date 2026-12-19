// app/players/[id]/page.tsx — COURT PAPER player profile.
// Server component; data flow unchanged (fetchCachedJSON, revalidate 300).

export const revalidate = 300;

import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ApiError, fetchCachedJSON, fetchLeaders, fetchSeasonInfo, LEADERS_LIMIT } from '@/lib/api';
import { firstShowing, formatShortDate, formatSigned, isLowSample, isRated, joinMeta, knownPosition, percentileLabel, signedColor, teamLabel } from '@/lib/format';
import { BIQLeaderboardEntry, OnOffSplit, PlayerProfile } from '@/lib/types';
import { LowSampleMark, MeterBar, ScoreMeter, SectionHeader } from '@/components/biq/BiqKit';
import { SimilarPlayers } from '@/components/biq/SimilarPlayers';
import { BiqSeasons } from '@/components/biq/BiqSeasons';
import { ShotProfile } from '@/components/biq/ShotProfile';
import { SubjectPhoto } from '@/components/biq/SubjectPhoto';
import { RuleGrid, StatCell } from '@/components/biq/StatGrid';
import { TrendBars } from '@/components/biq/TrendBars';
import { JsonLd } from '@/components/JsonLd';
import { pageMetadata, SITE_URL } from '@/lib/site';

// A 0-100 score that the API withholds until there are enough games for it.
function ScoreCard({ label, value, caption, pending }: {
  label: string;
  value: number | null | undefined;
  caption: string;
  pending: string;
}) {
  return (
    <div className="biq-card" style={{ padding: 20 }}>
      <p className="biq-mono">{label}</p>
      <p className="biq-num" style={{ fontSize: 26, fontWeight: 600, margin: '10px 0 8px', color: value == null ? 'var(--fog)' : undefined }}>
        {value == null ? '—' : value.toFixed(1)}
      </p>
      <MeterBar value={value ?? 0} />
      <p className="biq-mono" style={{ marginTop: 8, fontSize: 10 }}>{value == null ? pending : caption}</p>
    </div>
  );
}

function OnOffTiles({ onOff }: { onOff: OnOffSplit }) {
  const tiles: { label: string; value: number | null | undefined; note: string }[] = [
    { label: 'On the floor', value: onOff.onNet, note: `Team net rating · ${onOff.onPossessions.toLocaleString('en-US')} possessions` },
    { label: 'Off the floor', value: onOff.offNet, note: `Team net rating · ${onOff.offPossessions.toLocaleString('en-US')} possessions` },
    { label: 'On/off swing', value: onOff.diff, note: 'Points per 100 possessions the team gains with him on' },
  ];
  return (
    <RuleGrid min={220}>
      {tiles.map((tile) => (
        <div key={tile.label} style={{ padding: 20 }}>
          <p className="biq-mono">{tile.label}</p>
          <p
            className="biq-num"
            style={{ fontSize: 26, fontWeight: 600, marginTop: 10, color: tile.value == null ? 'var(--fog)' : signedColor(tile.value) }}
          >
            {tile.value == null ? '—' : formatSigned(tile.value)}
          </p>
          <p className="biq-mono" style={{ marginTop: 8, fontSize: 10 }}>{tile.note}</p>
        </div>
      ))}
    </RuleGrid>
  );
}

// Shared by generateMetadata and the page; Next dedupes the identical fetch.
function fetchPlayer(id: string) {
  return fetchCachedJSON<PlayerProfile>(`/api/players/${id}`, 300);
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  if (!/^\d+$/.test(params.id)) return { title: 'Player not found' };
  try {
    const player = await fetchPlayer(params.id);
    return pageMetadata({
      title: `${player.name} player profile`,
      description: `${player.name} (${[teamLabel(player), knownPosition(player.position)].filter(Boolean).join(', ')}): ${isRated(player) ? `BIQ ${player.biqScore.toFixed(1)}, ${player.biqTier}` : 'not yet rated'}. Recent form, efficiency, splits and game log.`,
      path: `/players/${player.id}`,
      image: `/players/${player.id}/opengraph-image`,
    });
  } catch (error) {
    // The page itself decides between 404 and an error; don't fail here first.
    return { title: error instanceof ApiError && error.isNotFound ? 'Player not found' : 'Player profile' };
  }
}

export default async function PlayerPage({ params }: { params: { id: string } }) {
  // The API 422s on non-numeric ids; that's a missing page, not an outage.
  if (!/^\d+$/.test(params.id)) notFound();

  const seasonInfo = await fetchSeasonInfo();
  let player: PlayerProfile;

  try {
    player = await fetchPlayer(params.id);
  } catch (error) {
    // Only a real 404 means the player doesn't exist. Anything else is a
    // backend problem and should surface as an error, not "not found".
    if (error instanceof ApiError && error.isNotFound) {
      notFound();
    }
    console.error(`Failed to load player ${params.id}`, error);
    throw error;
  }

  const profileJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${SITE_URL}/players/${player.id}`,
    mainEntity: {
      '@type': 'Person',
      name: player.name,
      jobTitle: 'Professional basketball player',
    },
  };

  // Where the player sits on the leaderboard, read from the same cached
  // fetch the homepage and leaderboard use. The board is ordered by rank
  // score, not BIQ, so without this a reader arriving from it sees a
  // different number here with nothing tying the two together.
  let leaders: BIQLeaderboardEntry[] = [];
  try {
    leaders = await fetchLeaders();
  } catch (error) {
    console.error('Failed to load leaderboard for profile rank', error);
  }
  const rankIndex = leaders.findIndex((p) => p.id === player.id);
  const rankEntry = rankIndex >= 0 ? leaders[rankIndex] : null;
  // Compare against the current #1 (or #2 when this is #1) rather than a
  // fixed player, which made one profile offer a comparison with himself.
  const rival = leaders.find((p) => p.id !== player.id);
  const compareWith = rival?.id ?? (player.id === 201939 ? 2544 : 201939);

  // Older API responses carry no season or games count; fall back gracefully.
  const season = player.season ?? seasonInfo?.season ?? null;
  const gamesPlayed = player.gamesPlayed ?? (player.gameLog ?? []).length;
  const rated = isRated({ rated: player.rated, gamesPlayed });
  const lowSample = isLowSample({ rated: player.rated, gamesPlayed, biqLowSample: player.biqLowSample });
  const biqRank = rated ? percentileLabel(player.biqPercentile) : null;
  const similar = rated ? player.similarPlayers ?? [] : [];
  const dataThrough = seasonInfo?.season === season ? formatShortDate(seasonInfo?.dataThrough) : null;
  const advanced = player.advanced ?? null;

  // Each stat shows once: the API repeats TS%, PPG, APG, AST/TOV, eFG%, 3PA and
  // FT rate across the topline, efficiency and analytics lists, and BIQ is
  // already the cover's verdict. The richer cards (with a percentile and an
  // explanation) win, so this runs topline, efficiency, analytics, even though
  // Analytics now renders first: it keeps the stats only it carries.
  const keepNew = firstShowing(['BIQ']);
  const toplineStats = keepNew(player.stats ?? []);
  const efficiencyStats = advanced ? keepNew(advanced.efficiency) : [];
  const analyticsBlocks = (player.analyticsBlocks ?? [])
    .map((block) => ({ ...block, stats: keepNew(block.stats) }))
    .filter((block) => block.stats.length > 0);

  // Jump links for a page that runs ~17 phone screens. Only sections that
  // will actually render are listed.
  const history = rated ? player.biqHistory ?? [] : [];
  const shotsShown = Boolean(advanced?.shotProfile.some((zone) => zone.attempts > 0));
  const jumpLinks = [
    ...(analyticsBlocks.length ? [{ id: 'analytics', label: 'Analytics' }] : []),
    { id: 'topline', label: 'Topline' },
    ...(history.length > 1 ? [{ id: 'seasons', label: 'By season' }] : []),
    { id: 'breakdown', label: 'Breakdown' },
    ...(similar.length ? [{ id: 'similar', label: 'Similar' }] : []),
    ...(advanced ? [{ id: 'per100', label: 'Per 100' }, { id: 'efficiency', label: 'Efficiency' }] : []),
    ...(shotsShown ? [{ id: 'shots', label: 'Shots' }] : []),
    ...(advanced?.onOff ? [{ id: 'onoff', label: 'On / off' }] : []),
    { id: 'trend', label: 'Trend' },
    { id: 'splits', label: 'Splits' },
    { id: 'gamelog', label: 'Game log' },
  ];

  return (
    <main className="biq-page" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
      <JsonLd data={profileJsonLd} />

      {/* ---------------- COVER ---------------- */}
      <section style={{ padding: '56px 0 40px' }}>
        <p className="biq-mono">
          {joinMeta(season, dataThrough ? `Through ${dataThrough}` : null)}
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 40,
            marginTop: 28,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, minWidth: 0 }}>
            <SubjectPhoto id={player.id} name={player.name} size={132} />
            <div style={{ minWidth: 0 }}>
              <h1 className="biq-display biq-hero-size">{player.name}</h1>
              <p style={{ marginTop: 8, fontSize: 15, color: 'var(--fog)' }}>
                {joinMeta(
                  teamLabel(player),
                  knownPosition(player.position),
                  `${gamesPlayed} ${gamesPlayed === 1 ? 'game' : 'games'} played`,
                )}
              </p>
            </div>
          </div>

          <div>
            {rated ? (
              <ScoreMeter
                value={player.biqScore}
                label="BIQ SCORE"
                tier={player.biqTier}
                size="xl"
                align="right"
                className="player-verdict"
              />
            ) : null}
            {biqRank || (rated && lowSample) ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
                {biqRank ? <span className="biq-mono">{biqRank} among rotation players</span> : null}
                {rated && lowSample ? <LowSampleMark /> : null}
              </div>
            ) : null}
            {!rated ? (
              // No grade to show: the API's 50.0 here is a placeholder.
              <div className="player-verdict" style={{ textAlign: 'right' }}>
                <p className="biq-mono">BIQ score</p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                  <span className="biq-chip">Not yet rated</span>
                </div>
              </div>
            ) : null}
            <p className="biq-mono player-rank-line">
              {rankEntry ? (
                <Link href="/leaderboard" className="biq-link">
                  Leaderboard #{rankIndex + 1} · rank score {rankEntry.biqRankScore.toFixed(1)}
                </Link>
              ) : leaders.length ? (
                <Link href="/leaderboard" className="biq-link">
                  {leaders.length < LEADERS_LIMIT ? 'Not qualified for the leaderboard' : `Not in the top ${LEADERS_LIMIT}`}
                </Link>
              ) : null}
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 16,
            marginTop: 40,
          }}
        >
          {/* Form and consistency need games; with none they would only say so twice. */}
          {gamesPlayed > 0 ? (
            <>
            <ScoreCard
              label="Recent form"
              value={player.recentFormScore}
              caption="Latest games against his season"
              pending="Needs a few more games"
            />
            <ScoreCard
              label="Consistency"
              value={player.consistencyScore}
              caption="Game-to-game stability"
              pending="Needs a few more games"
            />
            </>
          ) : null}
          {/* The player-specific note, in the cover rather than a section of its
              own further down; the old one-line "read" only restated the tier. */}
          {player.insight && gamesPlayed > 0 ? (
            <div className="biq-card" style={{ padding: 20, borderLeft: '3px solid var(--key)' }}>
              <p className="biq-mono">Analyst note</p>
              <p style={{ marginTop: 10, fontSize: 14, lineHeight: 1.6, color: 'var(--ink-2)' }}>
                {player.insight}
              </p>
            </div>
          ) : null}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28 }}>
          {gamesPlayed > 0 ? (
            <Link href={`/compare?a=${player.id}&b=${compareWith}`} className="biq-btn">
              Compare this player
            </Link>
          ) : null}
          <Link href="/players" className="biq-btn-ghost">
            All players
          </Link>
        </div>
      </section>

      {gamesPlayed > 0 ? (
        <>
        <nav aria-label="Profile sections" className="biq-jump">
          {jumpLinks.map((link) => (
            <a key={link.id} href={`#${link.id}`} className="biq-jump-link">
              {link.label}
            </a>
          ))}
        </nav>

        {/* ---------------- ANALYTICS — first, it's what people come for ---------------- */}
        {analyticsBlocks.length ? (
          <section id="analytics" className="biq-anchor" style={{ padding: '40px 0' }}>
            <SectionHeader title="Analytics" />
            {analyticsBlocks.map((block) => (
              <div key={block.title} style={{ marginTop: 32 }}>
                <p className="biq-mono biq-signal" style={{ marginBottom: 14 }}>{block.title}</p>
                <RuleGrid>
                  {block.stats.map((stat) => (
                    <StatCell key={`${block.title}-${stat.label}`} {...stat} />
                  ))}
                </RuleGrid>
              </div>
            ))}
          </section>
        ) : null}

        {/* ---------------- TOPLINE ---------------- */}
        <section id="topline" className="biq-anchor" style={{ padding: '40px 0' }}>
          <SectionHeader title="Topline" />
          <div style={{ marginTop: 24 }}>
            <RuleGrid min={300}>
              {toplineStats.map((stat) => (
                <StatCell key={stat.label} {...stat} />
              ))}
            </RuleGrid>
          </div>
        </section>

        {/* ---------------- BIQ BY SEASON ---------------- */}
        {history.length > 1 ? (
          <section id="seasons" className="biq-anchor" style={{ padding: '40px 0' }}>
            <SectionHeader title="BIQ by season" />
            <BiqSeasons seasons={history} />
          </section>
        ) : null}

        {/* ---------------- BIQ BREAKDOWN ---------------- */}
        <section id="breakdown" className="biq-anchor" style={{ padding: '40px 0' }}>
          <SectionHeader title="BIQ breakdown" />
          <p style={{ marginTop: 20, maxWidth: '64ch', fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
            Each component is a percentile against rotation players, 0 to 100. The weight is its share
            of BIQ.
          </p>
          <ol style={{ listStyle: 'none', margin: '12px 0 0', padding: 0 }}>
            {(player.biqBreakdown ?? []).map((component) => (
              <li key={component.label} className="biq-row">
                <div className="biq-weight-row">
                  <span className="biq-display" style={{ fontSize: 16, fontWeight: 600 }}>
                    {component.label}
                  </span>
                  <span style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--fog)' }}>
                    {component.explanation}
                  </span>
                  <span className="biq-weight-bar">
                    <MeterBar value={component.score} />
                    <span className="biq-mono" style={{ display: 'block', marginTop: 6, fontSize: 10 }}>
                      Weight {Math.round(component.weight * 100)}%
                    </span>
                  </span>
                  <span className="biq-num" style={{ fontSize: 20, fontWeight: 600, justifySelf: 'end' }}>
                    {Math.round(component.score)}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------------- SIMILAR PLAYERS ---------------- */}
        {similar.length ? (
          <section id="similar" className="biq-anchor" style={{ padding: '40px 0' }}>
            <SectionHeader title="Similar players" />
            <p style={{ marginTop: 20, maxWidth: '64ch', fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
              Matched on seven component scores, closest first. A loose match means no one plays much
              like him.
            </p>
            <SimilarPlayers playerId={player.id} players={similar} />
          </section>
        ) : null}

        {/* ---------------- PER 100, EFFICIENCY, SHOTS, ON/OFF ----------------
            Play-by-play detail. None of it feeds the BIQ score; it is here so
            the score can be checked against the play behind it. */}
        {advanced ? (
          <>
            <section id="per100" className="biq-anchor" style={{ padding: '40px 0' }}>
              <SectionHeader
                label={`${advanced.possessions.toLocaleString('en-US')} possessions`}
                title="Per 100 possessions"
              />
              <p style={{ marginTop: 20, maxWidth: '68ch', fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
                Percentiles are against rotation players, and a fuller gauge is always better.
                {advanced.lowSample
                  ? ' He has played too few possessions for these to have settled; read them as early returns.'
                  : ''}
              </p>
              <div style={{ marginTop: 24 }}>
                <RuleGrid min={180}>
                  {advanced.per100.map((stat) => (
                    <StatCell key={`per100-${stat.label}`} {...stat} />
                  ))}
                </RuleGrid>
              </div>
            </section>

            <section id="efficiency" className="biq-anchor" style={{ padding: '40px 0' }}>
              <SectionHeader title="Efficiency" />
              <div style={{ marginTop: 24 }}>
                <RuleGrid min={260}>
                  {efficiencyStats.map((stat) => (
                    <StatCell key={`efficiency-${stat.label}`} {...stat} />
                  ))}
                </RuleGrid>
              </div>
            </section>

            {advanced.shotProfile.some((zone) => zone.attempts > 0) ? (
              <section id="shots" className="biq-anchor" style={{ padding: '40px 0' }}>
                <SectionHeader title="Shot profile" />
                <div style={{ marginTop: 24 }}>
                  <ShotProfile zones={advanced.shotProfile} />
                </div>
              </section>
            ) : null}

            {advanced.onOff ? (
              <section id="onoff" className="biq-anchor" style={{ padding: '40px 0' }}>
                <SectionHeader title="On / off" />
                <p style={{ marginTop: 20, maxWidth: '68ch', fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
                  Net rating is the point margin per 100 possessions. On/off leans heavily on who he plays
                  with and who replaces him, so read it as context, not a verdict.
                </p>
                <div style={{ marginTop: 24 }}>
                  <OnOffTiles onOff={advanced.onOff} />
                </div>
              </section>
            ) : null}
          </>
        ) : null}

        {/* ---------------- RECENT TREND ---------------- */}
        <section id="trend" className="biq-anchor" style={{ padding: '40px 0' }}>
          <SectionHeader label="Points" title="Last 10 games" />
          <div className="biq-card" style={{ marginTop: 24, padding: 24 }}>
            <TrendBars data={player.recentTrend ?? []} />
          </div>
        </section>

        {/* ---------------- SPLITS ---------------- */}
        <section id="splits" className="biq-anchor" style={{ padding: '40px 0' }}>
          <SectionHeader title="Splits" />
          <div style={{ marginTop: 24 }}>
            <RuleGrid min={180}>
              {(player.splits ?? []).map((split) => (
                <div key={split.label} style={{ padding: 20 }}>
                  <p className="biq-mono">{split.label}</p>
                  <p className="biq-num" style={{ marginTop: 10, fontSize: 22, fontWeight: 600 }}>
                    {split.value}
                  </p>
                  {split.games != null ? (
                    <p className="biq-mono" style={{ marginTop: 8, fontSize: 10 }}>
                      {split.games} {split.games === 1 ? 'game' : 'games'}
                    </p>
                  ) : null}
                </div>
              ))}
            </RuleGrid>
          </div>
        </section>

        {/* ---------------- GAME LOG ---------------- */}
        <section id="gamelog" className="biq-anchor" style={{ padding: '40px 0 88px' }}>
          <SectionHeader
            label={`Latest ${(player.gameLog ?? []).length} of ${gamesPlayed} games`}
            title="Game log"
          />
          <div style={{ overflowX: 'auto', marginTop: 24 }}>
            <table className="biq-table" style={{ minWidth: 980 }}>
              <thead>
                <tr>
                  {['DATE', 'MATCHUP', 'W/L', 'MIN', 'PTS', 'REB', 'AST', 'STL', 'BLK', 'TOV', 'FG%', '3PT%', 'FT%', '+/-'].map((label) => (
                    <th key={label}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(player.gameLog ?? []).map((row, index) => (
                  <tr key={`${row.gameDate}-${row.matchup}-${index}`}>
                    <td style={{ color: 'var(--fog)', whiteSpace: 'nowrap' }}>
                      {formatShortDate(row.gameDate) ?? row.gameDate}
                    </td>
                    <td>{row.matchup}</td>
                    <td style={{ color: row.result === 'W' ? 'var(--up)' : 'var(--down)', fontWeight: 600 }}>
                      {row.result}
                    </td>
                    <td style={{ color: 'var(--fog)' }}>{row.minutes}</td>
                    <td style={{ fontWeight: 600 }}>{row.points}</td>
                    <td>{row.rebounds}</td>
                    <td>{row.assists}</td>
                    <td>{row.steals}</td>
                    <td>{row.blocks}</td>
                    <td>{row.turnovers}</td>
                    <td>{row.fgPct.toFixed(1)}</td>
                    <td>{row.threePct.toFixed(1)}</td>
                    <td>{row.ftPct.toFixed(1)}</td>
                    <td style={{ color: signedColor(row.plusMinus) }}>
                      {formatSigned(row.plusMinus, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        </>
      ) : (
        // Every section below is built from his games; with none, each would
        // be a grid of zeros.
        <section style={{ padding: '8px 0 88px' }}>
          <div className="biq-card" style={{ padding: 28, maxWidth: 640 }}>
            <p className="biq-display" style={{ fontSize: 18, fontWeight: 600 }}>
              No games yet this season
            </p>
            <p style={{ marginTop: 10, fontSize: 14, lineHeight: 1.6, color: 'var(--ink-2)' }}>
              {player.name}&apos;s profile fills in after his first game: the BIQ grade, stats,
              shot profile and game log all come from what he does on the floor.
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
