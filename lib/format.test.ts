import { describe, expect, it } from 'vitest';
import {
  formatLongDate,
  firstShowing,
  formatPct,
  formatShortDate,
  formatSigned,
  isLowSample,
  isRated,
  joinMeta,
  knownPosition,
  matchLabel,
  ordinal,
  percentileLabel,
  teamLabel,
} from './format';

describe('numbers', () => {
  it('formats percentages and signed values', () => {
    expect(formatPct(0.5123)).toBe('51.2%');
    expect(formatSigned(4.2)).toBe('+4.2');
    // A real minus sign, so columns of numbers line up.
    expect(formatSigned(-3)).toBe('−3.0');
    expect(formatSigned(0)).toBe('0.0');
  });

  it('writes ordinals, including the teens', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 93, 101, 111].map(ordinal)).toEqual([
      '1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '93rd', '101st', '111th',
    ]);
  });
});

describe('formatShortDate', () => {
  it('reads the calendar date as written, with no time-zone shift', () => {
    expect(formatShortDate('2026-11-09')).toBe('Nov 9');
    expect(formatShortDate('2026-01-31T23:00:00Z')).toBe('Jan 31');
  });

  it('gives null for anything that is not a date', () => {
    expect(formatShortDate('')).toBeNull();
    expect(formatShortDate(null)).toBeNull();
    expect(formatShortDate('2026-13-01')).toBeNull();
  });
});

describe('labels', () => {
  it('treats placeholder positions as unknown', () => {
    expect(knownPosition('G-F')).toBe('G-F');
    expect(knownPosition(' Active Player ')).toBeNull();
    expect(knownPosition('N/A')).toBeNull();
    expect(knownPosition('')).toBeNull();
    expect(knownPosition(null)).toBeNull();
  });

  it('joins only the parts that exist', () => {
    expect(joinMeta('BOS', null, 'G', false, '')).toBe('BOS · G');
    expect(joinMeta()).toBe('');
  });

  it('marks a player off every roster with his last team', () => {
    expect(teamLabel({ team: 'BOS' })).toBe('BOS');
    expect(teamLabel({ team: 'BOS', onRoster: false })).toBe('Not on a roster (last: BOS)');
  });

  it('counts a score as a grade only when the player was rated and has played', () => {
    expect(isRated({})).toBe(true);
    expect(isRated({ rated: false })).toBe(false);
    expect(isRated({ gamesPlayed: 0 })).toBe(false);
    expect(isRated({ rated: true, gamesPlayed: 12 })).toBe(true);
  });

  it('marks a low-sample score only when there is a real score to mark', () => {
    expect(isLowSample({ biqLowSample: true, gamesPlayed: 3 })).toBe(true);
    expect(isLowSample({ biqLowSample: false, gamesPlayed: 3 })).toBe(false);
    // Older API responses carry no flag.
    expect(isLowSample({ gamesPlayed: 3 })).toBe(false);
    // An unrated player shows "Not yet rated", not a low-sample score.
    expect(isLowSample({ biqLowSample: true, rated: false })).toBe(false);
  });
});

describe('firstShowing', () => {
  it('keeps each stat where it first appears, across lists, ignoring case and spaces', () => {
    const once = firstShowing(['BIQ']);
    expect(once([{ label: 'BIQ' }, { label: 'PTS' }, { label: '3PA rate' }])).toEqual([
      { label: 'PTS' },
      { label: '3PA rate' },
    ]);
    expect(once([{ label: 'pts' }, { label: '3PA Rate' }, { label: 'AST' }])).toEqual([{ label: 'AST' }]);
  });
});

describe('percentileLabel', () => {
  it('writes a rank as an ordinal percentile, from the 1st to the 99th', () => {
    expect(percentileLabel(87.4)).toBe('87th percentile');
    expect(percentileLabel(100)).toBe('99th percentile');
    expect(percentileLabel(0)).toBe('1st percentile');
    expect(percentileLabel(null)).toBeNull();
  });
});

describe('matchLabel', () => {
  it('puts a component gap into words', () => {
    expect(matchLabel(0)).toBe('Very close match');
    expect(matchLabel(10)).toBe('Very close match');
    expect(matchLabel(10.1)).toBe('Close match');
    expect(matchLabel(16)).toBe('Close match');
    expect(matchLabel(16.4)).toBe('Loose match');
  });
});

describe('formatLongDate', () => {
  it('spells out the month', () => {
    expect(formatLongDate('2026-12-20')).toBe('December 20, 2026');
    expect(formatLongDate('2027-01-05T10:00:00Z')).toBe('January 5, 2027');
  });

  it('is null for anything else', () => {
    expect(formatLongDate(null)).toBeNull();
    expect(formatLongDate('soon')).toBeNull();
    expect(formatLongDate('2026-13-01')).toBeNull();
  });
});
