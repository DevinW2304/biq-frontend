import { formatShortDate } from './format';
import type { TrendPoint } from './types';

/** What to print under a bar: the opponent ("CHA"), or G1..Gn from older APIs. */
export function trendLabel(point: TrendPoint, index: number): string {
  return point.label && !/^G\d+$/.test(point.label) ? point.label : `G${index + 1}`;
}

/** One game in words: "Dec 18 at CHA" or "Dec 16 vs SAC"; just the label when the API has no more. */
export function trendGame(point: TrendPoint, index: number): string {
  const date = formatShortDate(point.gameDate);
  const opponent = trendLabel(point, index);
  const venue = point.matchup?.includes('@') ? 'at' : point.matchup ? 'vs' : '';
  return [date, venue && opponent ? `${venue} ${opponent}` : opponent].filter(Boolean).join(' ');
}

/** The chart as a sentence, for screen readers: every game and its points, oldest first. */
export function describeTrend(points: TrendPoint[]): string {
  if (!points.length) return 'No recent games.';
  const games = points.map((point, index) => `${trendGame(point, index)}, ${point.value.toFixed(0)}`);
  return `Points in the last ${points.length} games, oldest first: ${games.join('; ')}.`;
}
