import { describe, expect, it } from 'vitest';
import { outboundUrl, track } from './analytics';

describe('outboundUrl', () => {
  const here = 'https://biq-mind.vercel.app/players/2544';

  it('returns links to other sites', () => {
    expect(outboundUrl('https://biq-coach.vercel.app', here)).toBe('https://biq-coach.vercel.app/');
  });

  it('ignores links on this site, relative or absolute', () => {
    expect(outboundUrl('/leaderboard', here)).toBeNull();
    expect(outboundUrl('https://biq-mind.vercel.app/teams', here)).toBeNull();
  });

  it('ignores mailto and malformed links', () => {
    expect(outboundUrl('mailto:someone@example.com', here)).toBeNull();
    expect(outboundUrl('http://[bad', here)).toBeNull();
  });
});

describe('track', () => {
  it('does nothing when analytics is not loaded', () => {
    expect(() => track('search_submit', { from: 'test' })).not.toThrow();
  });
});
