import { describe, expect, it } from 'vitest';
import {
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  PAGES,
  fitDescription,
  playerDescription,
  playerTitle,
  teamDescription,
  teamTitle,
} from './meta';
import type { PlayerProfile, TeamProfile } from './types';

const card = (label: string, value: string) => ({ label, value });

const lebron = {
  id: 2544,
  name: 'LeBron James',
  team: 'Philadelphia 76ers',
  position: 'F',
  season: '2026-27',
  gamesPlayed: 22,
  stats: [card('BIQ', '65.8'), card('PPG', '17.7'), card('RPG', '6.5'), card('APG', '6.4')],
  biqScore: 65.8,
  biqTier: 'Situational Contributor',
  biqPercentile: 84.5,
  rated: true,
  onRoster: true,
} as unknown as PlayerProfile;

const lakers = {
  id: 1610612747,
  name: 'Los Angeles Lakers',
  conference: 'West',
  division: 'Pacific',
  season: '2026-27',
  stats: [card('Record', '22-6'), card('Net Rating', '5.9'), card('Off Rating', '118.5'), card('Def Rating', '112.6')],
  lineupInsight: '',
} as TeamProfile;

const inRange = (text: string) => text.length >= DESCRIPTION_MIN && text.length <= DESCRIPTION_MAX;

describe('fitDescription', () => {
  it('keeps sentences in order and skips the ones that would run long', () => {
    expect(fitDescription(['One.', 'x'.repeat(20), 'Two.'], 12)).toBe('One. Two.');
  });

  it('cuts an overlong first sentence at a word', () => {
    const out = fitDescription(['alpha beta gamma delta'], 15);
    expect(out).toBe('alpha beta…');
    expect(out.length).toBeLessThanOrEqual(15);
  });

  it('ignores empty parts', () => {
    expect(fitDescription([null, '', false, 'Only.'])).toBe('Only.');
  });
});

describe('static pages', () => {
  it.each(Object.entries(PAGES))('%s has a 140-160 character description', (_, page) => {
    expect(page.description.length).toBeGreaterThanOrEqual(DESCRIPTION_MIN);
    expect(page.description.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  });

  it('gives every page its own title and description', () => {
    const pages = Object.values(PAGES);
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
  });
});

describe('player pages', () => {
  it('titles with the season', () => {
    expect(playerTitle(lebron)).toBe('LeBron James Stats 2026-27');
  });

  it('describes a rated player from the data, within range', () => {
    const text = playerDescription(lebron);
    expect(text).toContain('17.7 points, 6.5 rebounds and 6.4 assists');
    expect(text).toContain('BIQ 65.8');
    expect(text).toContain('85th percentile');
    expect(inRange(text)).toBe(true);
  });

  it("doesn't print zeros for a player with no games", () => {
    const rookie = { ...lebron, name: 'Ariel Hukporti', gamesPlayed: 0, rated: false, stats: [card('PPG', '0.0'), card('RPG', '0.0'), card('APG', '0.0')] };
    const text = playerDescription(rookie as PlayerProfile);
    expect(text).not.toContain('0.0');
    expect(text).toContain('no BIQ rating yet');
    expect(inRange(text)).toBe(true);
  });

  it('leaves out the team of a player not on a roster', () => {
    const text = playerDescription({ ...lebron, onRoster: false } as PlayerProfile);
    expect(text).not.toContain('76ers');
  });
});

describe('team pages', () => {
  it('titles with the season', () => {
    expect(teamTitle(lakers)).toBe('Los Angeles Lakers Stats 2026-27');
  });

  it('describes record and ratings, signing the net rating', () => {
    const text = teamDescription(lakers);
    expect(text).toContain('22-6 record, net rating +5.9, offense 118.5, defense 112.6');
    expect(inRange(text)).toBe(true);
  });

  it('keeps a negative net rating as it is', () => {
    const bad = { ...lakers, stats: [card('Record', '6-22'), card('Net Rating', '-8.1')] };
    expect(teamDescription(bad as TeamProfile)).toContain('net rating -8.1');
  });
});
