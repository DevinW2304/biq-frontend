// Head-to-head edges for the compare page: which of two players is better on
// each shared number. Pure, so the page stays a plain server component.
import type { ComparePlayerCard } from './types';

export type Side = 'a' | 'b';

/** Stats where the smaller number is the better one. */
const LOWER_IS_BETTER = new Set(['tov', 'tov%', 'tov/g', 'turnovers', 'pf']);

/** "62.1%" -> 62.1, "1.49" -> 1.49; null for anything that isn't a number. */
export function parseStat(value: string | number | null | undefined): number | null {
  if (value == null) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const n = Number.parseFloat(value.replace(/[%,\s]/g, ''));
  return Number.isFinite(n) ? n : null;
}

/** Who is ahead on one number. Equal (or missing) gives no edge. */
export function edgeOf(label: string, a: number | null, b: number | null): Side | null {
  if (a == null || b == null || a === b) return null;
  const lowerWins = LOWER_IS_BETTER.has(label.trim().toLowerCase());
  return (lowerWins ? a < b : a > b) ? 'a' : 'b';
}

export type HeadToHead = {
  /** stat label -> side ahead, for every label both cards carry. */
  stats: Map<string, Side | null>;
  biq: Side | null;
  form: Side | null;
  /** Categories each side leads, out of `total` that could be decided. */
  wins: Record<Side, number>;
  total: number;
};

/**
 * Compares the numbers the cards show, at the precision they show them, so an
 * "edge" never goes to a player whose displayed value reads the same.
 */
export function headToHead(a: ComparePlayerCard, b: ComparePlayerCard): HeadToHead {
  const bStats = new Map(b.stats.map((stat) => [stat.label, stat.value]));
  const stats = new Map<string, Side | null>();
  for (const stat of a.stats) {
    if (stat.label === 'BIQ' || !bStats.has(stat.label)) continue;
    stats.set(stat.label, edgeOf(stat.label, parseStat(stat.value), parseStat(bStats.get(stat.label))));
  }
  const shown = (n: number | null | undefined) => (n == null ? null : Number(n.toFixed(1)));
  // An unrated player's score is a placeholder: nothing to win or lose on.
  const graded = a.rated !== false && b.rated !== false;
  const biq = graded ? edgeOf('BIQ', shown(a.biqScore), shown(b.biqScore)) : null;
  const form = edgeOf('Recent form', shown(a.recentFormScore), shown(b.recentFormScore));

  const decided = [biq, form, ...Array.from(stats.values())];
  return {
    stats,
    biq,
    form,
    wins: {
      a: decided.filter((side) => side === 'a').length,
      b: decided.filter((side) => side === 'b').length,
    },
    total: decided.length,
  };
}

/**
 * The BIQ line under the two cards: who leads and by how much, at the one
 * decimal the cards print. An unrated player's score is a placeholder, so
 * there is no comparison until both are graded.
 */
export function advantageLine(a: ComparePlayerCard, b: ComparePlayerCard): string {
  const unrated = [a, b].filter((player) => player.rated === false).map((player) => player.name);
  if (unrated.length) return `No BIQ comparison yet · ${unrated.join(' and ')} not yet rated`;
  const shownA = Number(a.biqScore.toFixed(1));
  const shownB = Number(b.biqScore.toFixed(1));
  const gap = Math.abs(shownA - shownB).toFixed(1);
  if (shownA > shownB) return `BIQ advantage +${gap} · ${a.name}`;
  if (shownB > shownA) return `BIQ advantage +${gap} · ${b.name}`;
  return 'BIQ advantage 0.0 · Even';
}

/** The verdict's only extra: whose score rests on a small sample. Null when
 *  neither does, or when a player is unrated (the advantage line says so). */
export function sampleNote(a: ComparePlayerCard, b: ComparePlayerCard): string | null {
  if (a.rated === false || b.rated === false) return null;
  const thin = [a, b].filter((player) => player.biqLowSample === true);
  if (thin.length === 2) return 'Both scores rest on small samples so far.';
  return thin.length ? `${thin[0].name}'s score rests on a small sample so far.` : null;
}
