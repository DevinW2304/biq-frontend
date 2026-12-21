// Page titles and search-result descriptions. Static pages read theirs from
// PAGES; player and team pages build theirs from the data. Search engines
// show about 155 characters, so every description aims for 140 to 160.
import { isRated, knownPosition, percentileLabel } from '@/lib/format';
import type { PlayerProfile, StatCardData, TeamProfile } from '@/lib/types';

export const DESCRIPTION_MIN = 140;
export const DESCRIPTION_MAX = 160;

/**
 * Joins sentences in order, skipping any that would run past `max`, so the
 * list can go from most to least important and end with optional filler.
 * A first sentence that is already too long is cut at a word.
 */
export function fitDescription(sentences: (string | null | undefined | false)[], max = DESCRIPTION_MAX): string {
  let out = '';
  for (const sentence of sentences) {
    if (!sentence) continue;
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length <= max) out = next;
    else if (!out) out = `${sentence.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
  }
  return out;
}

export const PAGES = {
  home: {
    title: 'BIQ | NBA Player Ratings and Rankings',
    description:
      'BIQ rates every NBA player’s season from 0 to 100 and shows the work: the top 20, the best starting five, player and team stats, and side-by-side comparisons.',
  },
  leaderboard: {
    title: 'NBA Player Rankings',
    description:
      'Every qualified NBA player ranked by BIQ rank score, with engine, creation, efficiency, impact and availability broken out. Sort the table or compare any two.',
  },
  players: {
    title: 'NBA Player Stats and Profiles',
    description:
      'Search every active NBA player and open a BIQ profile: this season’s score and percentile, shooting, on/off impact, splits, game log and similar players.',
  },
  teams: {
    title: 'NBA Team Stats and Ratings',
    description:
      'All 30 NBA teams ranked by net rating, with record, offensive and defensive ratings and a dashboard for each: four factors, shot profile, lineups and roster.',
  },
  compare: {
    title: 'Compare NBA Players',
    description:
      'Put two NBA players side by side: BIQ score, the inputs behind it, per-100 stats, shooting and impact, with a plain verdict on who leads and where it’s close.',
  },
  model: {
    title: 'How BIQ Works',
    description:
      'How BIQ is built: the eight inputs and their weights, how each becomes a league percentile, the rank score behind the leaderboard, and how the model was tested.',
  },
  privacy: {
    title: 'Privacy Policy',
    description:
      'What BIQ collects and why: no accounts, no ads and no tracking cookies. Analytics run only if you accept, and only to count visits. Where the stats come from.',
  },
  terms: {
    title: 'Terms of Use',
    description:
      'Terms for using BIQ: the ratings and stats are for information and entertainment, may contain errors or delays, and aren’t betting advice. Not an NBA site.',
  },
  contact: {
    title: 'Contact',
    description:
      'Get in touch with BIQ: report a wrong number, ask how a rating was built, send feedback on the site, or make a privacy request. Every message goes to one inbox.',
  },
} as const;

/** "Stats 2026-27" when the season is known, plain "Stats" when it isn't. */
function statsLabel(season: string | null | undefined): string {
  return season ? `Stats ${season}` : 'Stats';
}

/** A stat card's value by its label ("PPG"), or null when it's missing. */
function stat(stats: StatCardData[] | undefined, label: string): string | null {
  const value = stats?.find((card) => card.label === label)?.value;
  return value && value !== '—' ? value : null;
}

export function playerTitle(player: Pick<PlayerProfile, 'name' | 'season'>): string {
  return `${player.name} ${statsLabel(player.season)}`;
}

export function playerDescription(player: PlayerProfile): string {
  const team = player.onRoster === false ? null : player.team;
  const position = knownPosition(player.position);
  const who = [team, position].filter(Boolean).join(', ');
  const ppg = stat(player.stats, 'PPG');
  const rpg = stat(player.stats, 'RPG');
  const apg = stat(player.stats, 'APG');
  const rated = isRated(player);
  // A player with no games has 0.0 everywhere; say so instead of printing it.
  const line = player.gamesPlayed > 0 && ppg && rpg && apg ? `: ${ppg} points, ${rpg} rebounds and ${apg} assists a game` : '';
  const percentile = rated ? percentileLabel(player.biqPercentile) : null;

  return fitDescription([
    `${player.name}${who ? ` (${who})` : ''} ${player.season ?? ''} stats${line}.`.replace(/\s+stats/, ' stats'),
    rated
      ? `BIQ ${player.biqScore.toFixed(1)}${player.biqTier ? `, ${player.biqTier}` : ''}${percentile ? `, ${percentile}` : ''}.`
      : player.gamesPlayed === 0
        ? 'No games yet this season, so there’s no BIQ rating yet.'
        : 'Not yet rated by BIQ.',
    'Shooting, on/off impact, splits and game log.',
    'Updated daily.',
  ]);
}

export function teamTitle(team: Pick<TeamProfile, 'name' | 'season'>): string {
  return `${team.name} ${statsLabel(team.season)}`;
}

export function teamDescription(team: TeamProfile): string {
  const record = stat(team.stats, 'Record');
  const net = stat(team.stats, 'Net Rating');
  const off = stat(team.stats, 'Off Rating');
  const def = stat(team.stats, 'Def Rating');
  const parts = [
    record && `${record} record`,
    net && `net rating ${net.startsWith('-') ? net : `+${net}`}`,
    off && def && `offense ${off}, defense ${def}`,
  ].filter(Boolean);

  return fitDescription([
    `${team.name} ${team.season ?? ''} stats${parts.length ? `: ${parts.join(', ')}` : ''}.`.replace(/\s+stats/, ' stats'),
    'Four factors, shot profile, lineups and roster BIQ.',
    team.conference && team.division ? `${team.conference}, ${team.division} Division.` : null,
    'Updated daily.',
  ]);
}
