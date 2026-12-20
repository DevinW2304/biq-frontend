import { describe, expect, it } from 'vitest';

import { describeTrend, trendGame, trendLabel } from './trend';

const away = { label: 'CHA', value: 20, gameDate: '2026-12-18', matchup: 'OKC @ CHA' };
const home = { label: 'SAC', value: 27, gameDate: '2026-12-16', matchup: 'OKC vs. SAC' };

describe('trend labels', () => {
  it('names the opponent, and falls back to the game number for older APIs', () => {
    expect(trendLabel(away, 0)).toBe('CHA');
    expect(trendLabel({ label: 'G3', value: 1 }, 2)).toBe('G3');
    expect(trendLabel({ label: '', value: 1 }, 4)).toBe('G5');
  });

  it('says when and where each game was', () => {
    expect(trendGame(away, 0)).toBe('Dec 18 at CHA');
    expect(trendGame(home, 0)).toBe('Dec 16 vs SAC');
    expect(trendGame({ label: 'G1', value: 1 }, 0)).toBe('G1');
  });

  it('reads the whole chart as one sentence, oldest first', () => {
    expect(describeTrend([home, away])).toBe('Points in the last 2 games, oldest first: Dec 16 vs SAC, 27; Dec 18 at CHA, 20.');
    expect(describeTrend([])).toBe('No recent games.');
  });
});
