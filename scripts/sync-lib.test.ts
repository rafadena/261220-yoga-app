import { describe, expect, it } from 'vitest';
import { chunk, mergeLibrary, parseIsoDuration, validateConfig, type VideoDetails } from './sync-lib';

describe('parseIsoDuration', () => {
  it.each([
    ['PT45S', 45],
    ['PT12M', 720],
    ['PT1H2M3S', 3723],
    ['PT1H', 3600],
    ['P1DT1M', 86460],
    ['P0D', 0],
  ])('%s → %i', (iso, sec) => expect(parseIsoDuration(iso)).toBe(sec));
  it('rejects junk', () => expect(() => parseIsoDuration('12:00')).toThrow());
});

const d = (id: string, extra: Partial<VideoDetails> = {}): VideoDetails => ({
  id,
  title: `T ${id}`,
  channel: 'C',
  durationSec: 600,
  thumbnail: null,
  embeddable: true,
  isUpcomingOrLive: false,
  ...extra,
});

describe('mergeLibrary', () => {
  it('gives a video every theme it is filed under and the earliest addedAt', () => {
    const out = mergeLibrary(
      [
        { videoId: 'a', theme: 'flow', addedAt: '2026-05-01T00:00:00Z' },
        { videoId: 'a', theme: 'morning', addedAt: '2026-03-01T00:00:00Z' },
        { videoId: 'a', theme: 'flow', addedAt: '2026-06-01T00:00:00Z' },
      ],
      [d('a')],
    );
    expect(out).toHaveLength(1);
    expect(out[0].themes).toEqual(['flow', 'morning']);
    expect(out[0].addedAt).toBe('2026-03-01T00:00:00Z');
  });
  it('drops deleted/private videos and live or upcoming streams', () => {
    const out = mergeLibrary(
      [
        { videoId: 'ok', theme: 'yin', addedAt: '2026-01-01T00:00:00Z' },
        { videoId: 'deleted', theme: 'yin', addedAt: '2026-01-01T00:00:00Z' },
        { videoId: 'live', theme: 'yin', addedAt: '2026-01-01T00:00:00Z' },
      ],
      [d('ok'), d('live', { isUpcomingOrLive: true })],
    );
    expect(out.map((v) => v.id)).toEqual(['ok']);
  });
  it('sorts newest first', () => {
    const out = mergeLibrary(
      [
        { videoId: 'old', theme: 'yin', addedAt: '2025-01-01T00:00:00Z' },
        { videoId: 'new', theme: 'yin', addedAt: '2026-01-01T00:00:00Z' },
      ],
      [d('old'), d('new')],
    );
    expect(out.map((v) => v.id)).toEqual(['new', 'old']);
  });
});

describe('chunk', () => {
  it('splits into batches', () => expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]));
});

describe('validateConfig', () => {
  it('accepts a valid config', () => {
    expect(validateConfig({ playlists: [{ id: ' PLabc ', theme: 'yin' }] })).toEqual([{ id: 'PLabc', theme: 'yin' }]);
  });
  it('rejects placeholders, bad slugs and empty lists', () => {
    expect(() => validateConfig({ playlists: [] })).toThrow();
    expect(() => validateConfig({ playlists: [{ id: 'PASTE_X', theme: 'yin' }] })).toThrow(/placeholder/);
    expect(() => validateConfig({ playlists: [{ id: 'PL1', theme: 'Yin Yoga' }] })).toThrow(/slug/);
  });
});
