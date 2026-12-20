import { describe, expect, it } from 'vitest';
import { bucketOf } from './buckets';
import {
  EMPTY_FILTERS,
  filterVideos,
  formatClock,
  formatMinutes,
  lastPlayedMap,
  pickForTime,
  sortVideos,
} from './library';
import type { UserState, Video } from './types';

const v = (id: string, min: number, themes: string[], addedAt = '2026-01-01T00:00:00Z'): Video => ({
  id,
  title: id,
  channel: 'c',
  durationSec: min * 60,
  thumbnail: null,
  themes,
  addedAt,
  embeddable: true,
});

const videos = [
  v('a', 5, ['meditation']),
  v('b', 20, ['flow']),
  v('c', 30, ['restorative', 'yin']),
  v('d', 45, ['flow', 'strength']),
  v('e', 75, ['yin']),
];
const noUser: UserState = { favourites: [], history: [], hidden: [] };
const ids = (vs: Video[]) => vs.map((x) => x.id);

describe('bucketOf', () => {
  it('treats the upper bound as inclusive', () => {
    expect(bucketOf(600)).toBe('xs');
    expect(bucketOf(601)).toBe('s');
    expect(bucketOf(1200)).toBe('s');
    expect(bucketOf(1201)).toBe('m');
    expect(bucketOf(3000)).toBe('l');
    expect(bucketOf(3001)).toBe('xl');
    expect(bucketOf(0)).toBe('xs');
  });
});

describe('filterVideos', () => {
  it('returns everything with no filters', () => {
    expect(filterVideos(videos, EMPTY_FILTERS, noUser)).toHaveLength(5);
  });
  it('matches ANY selected theme, including videos in several themes', () => {
    expect(ids(filterVideos(videos, { ...EMPTY_FILTERS, themes: ['flow'] }, noUser))).toEqual(['b', 'd']);
    expect(ids(filterVideos(videos, { ...EMPTY_FILTERS, themes: ['yin', 'strength'] }, noUser))).toEqual(['c', 'd', 'e']);
  });
  it('combines themes AND duration', () => {
    const f = { ...EMPTY_FILTERS, themes: ['flow'], buckets: ['s' as const] };
    expect(ids(filterVideos(videos, f, noUser))).toEqual(['b']);
  });
  it('returns an empty list when nothing matches', () => {
    expect(filterVideos(videos, { ...EMPTY_FILTERS, themes: ['nope'] }, noUser)).toEqual([]);
  });
  it('drops hidden videos and can show favourites only', () => {
    const user = { favourites: ['c', 'e'], history: [], hidden: ['e'] };
    expect(ids(filterVideos(videos, EMPTY_FILTERS, user))).toEqual(['a', 'b', 'c', 'd']);
    expect(ids(filterVideos(videos, { ...EMPTY_FILTERS, favouritesOnly: true }, user))).toEqual(['c']);
  });
});

describe('sortVideos', () => {
  it('sorts by duration both ways', () => {
    expect(ids(sortVideos(videos, 'shortest'))).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(ids(sortVideos(videos, 'longest'))).toEqual(['e', 'd', 'c', 'b', 'a']);
  });
  it('sorts newest first', () => {
    const vs = [v('old', 10, [], '2025-01-01T00:00:00Z'), v('new', 10, [], '2026-06-01T00:00:00Z')];
    expect(ids(sortVideos(vs, 'newest'))).toEqual(['new', 'old']);
  });
  it('puts never-practised first, then the longest ago', () => {
    const history = [
      { videoId: 'a', playedAt: '2026-12-01T08:00:00Z' },
      { videoId: 'b', playedAt: '2026-11-01T08:00:00Z' },
      { videoId: 'a', playedAt: '2026-10-01T08:00:00Z' },
    ];
    expect(ids(sortVideos(videos, 'least-practised', history))).toEqual(['c', 'd', 'e', 'b', 'a']);
  });
  it('does not mutate its input', () => {
    const copy = [...videos];
    sortVideos(videos, 'longest');
    expect(videos).toEqual(copy);
  });
});

describe('lastPlayedMap', () => {
  it('keeps the most recent session per video regardless of order', () => {
    const m = lastPlayedMap([
      { videoId: 'a', playedAt: '2026-12-01T00:00:00Z' },
      { videoId: 'a', playedAt: '2026-10-01T00:00:00Z' },
    ]);
    expect(m.get('a')).toBe(Date.parse('2026-12-01T00:00:00Z'));
  });
});

describe('pickForTime', () => {
  const first = () => 0;
  it('prefers videos that use most of the time', () => {
    expect(pickForTime(videos, 30, { rng: first })?.id).toBe('b'); // 20 and 30 min both ≥ 18
    expect(pickForTime(videos, 30, { rng: () => 0.99 })?.id).toBe('c');
  });
  it('falls back to anything that fits', () => {
    expect(pickForTime([v('short', 5, [])], 30, { rng: first })?.id).toBe('short');
  });
  it('returns null when nothing fits', () => {
    expect(pickForTime(videos, 4)).toBeNull();
  });
  it('can exclude the current suggestion', () => {
    expect(pickForTime(videos, 30, { rng: first, excludeId: 'b' })?.id).toBe('c');
  });
});

describe('formatting', () => {
  it('formats clocks', () => {
    expect(formatClock(5)).toBe('0:05');
    expect(formatClock(754)).toBe('12:34');
    expect(formatClock(3903)).toBe('1:05:03');
  });
  it('formats minutes, never below 1', () => {
    expect(formatMinutes(754)).toBe('13 min');
    expect(formatMinutes(10)).toBe('1 min');
  });
});
