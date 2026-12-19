import { describe, expect, it } from 'vitest';
import { describeGate, describeLowSample } from './model';
import type { ModelSummary } from './types';

function model(overrides: Partial<ModelSummary> = {}): ModelSummary {
  return {
    components: [],
    rankBlend: [],
    tiers: [],
    minGames: 45,
    minGamesFullSeason: 45,
    gamesIntoSeason: 82,
    minMinutes: 28,
    lowSampleGames: 15,
    lowSampleMinutes: 500,
    lowSampleGamesFullSeason: 15,
    lowSampleMinutesFullSeason: 500,
    ...overrides,
  };
}

describe('describeGate', () => {
  it('quotes the full-season gate once the season has run long enough', () => {
    expect(describeGate(model())).toBe('45+ games at 28+ minutes a night');
  });

  it('states the scaled gate early in the season without explaining the scaling', () => {
    expect(describeGate(model({ minGames: 16, gamesIntoSeason: 28 }))).toBe(
      'at least 16 of the first 28 games at 28+ minutes a night',
    );
  });
});

describe('describeLowSample', () => {
  it('states the full-season bar', () => {
    expect(describeLowSample(model())).toBe('fewer than 15 games or 500 minutes');
  });

  it('says the bar is for the season so far, early on', () => {
    expect(describeLowSample(model({ gamesIntoSeason: 25, lowSampleGames: 5, lowSampleMinutes: 152.4 }))).toBe(
      'fewer than 5 games or 152 minutes so far',
    );
  });

  it('gives nothing for an older API response without the bar', () => {
    const { lowSampleGames: _g, lowSampleMinutes: _m, ...old } = model();
    expect(describeLowSample(old as ModelSummary)).toBeNull();
  });
});
