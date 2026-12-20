import { describe, expect, it } from 'vitest';
import { lastSevenDays, relativeDay, streakDays } from './stats';

// Local-time dates so the tests pass in any time zone
const at = (y: number, m: number, d: number, h = 8) => new Date(y, m - 1, d, h).toISOString();
const now = new Date(2026, 11, 20, 18); // 20 Dec 2026, 18:00 local

describe('streakDays', () => {
  it('counts consecutive days ending today', () => {
    const h = [at(2026, 12, 18), at(2026, 12, 19), at(2026, 12, 20), at(2026, 12, 20, 20)].map((playedAt) => ({ videoId: 'x', playedAt }));
    expect(streakDays(h, now)).toBe(3);
  });
  it('keeps yesterday’s streak alive until today ends', () => {
    const h = [at(2026, 12, 18), at(2026, 12, 19)].map((playedAt) => ({ videoId: 'x', playedAt }));
    expect(streakDays(h, now)).toBe(2);
  });
  it('breaks on a missed day', () => {
    const h = [at(2026, 12, 16), at(2026, 12, 18)].map((playedAt) => ({ videoId: 'x', playedAt }));
    expect(streakDays(h, now)).toBe(0);
    expect(streakDays([], now)).toBe(0);
  });
});

describe('lastSevenDays', () => {
  it('sums sessions and minutes from the last 7 calendar days', () => {
    const videos = [{ id: 'a', durationSec: 1200 }, { id: 'b', durationSec: 600 }] as never;
    const h = [
      { videoId: 'a', playedAt: at(2026, 12, 13) }, // 8 days ago: excluded
      { videoId: 'a', playedAt: at(2026, 12, 14) },
      { videoId: 'b', playedAt: at(2026, 12, 20) },
      { videoId: 'gone', playedAt: at(2026, 12, 20) },
    ];
    expect(lastSevenDays(h, videos, now)).toEqual({ sessions: 3, minutes: 30 });
  });
});

describe('relativeDay', () => {
  it('describes calendar distance', () => {
    expect(relativeDay(at(2026, 12, 20, 1), now)).toBe('today');
    expect(relativeDay(at(2026, 12, 19, 23), now)).toBe('yesterday');
    expect(relativeDay(at(2026, 12, 15), now)).toBe('5 days ago');
    expect(relativeDay(at(2026, 11, 20), now)).toBe('4 weeks ago');
  });
});
