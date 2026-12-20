import { describe, expect, it } from 'vitest';
import {
  chunk,
  mergeLibrary,
  parseIsoDuration,
  playlistIdFrom,
  themeFromTitle,
  validateConfig,
  type VideoDetails,
} from './sync-lib';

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

describe('playlistIdFrom', () => {
  it('takes bare IDs and share links', () => {
    expect(playlistIdFrom('PLabc')).toBe('PLabc');
    expect(playlistIdFrom('https://youtube.com/playlist?list=PLui6Eyny-UzyQxrCXkO2-Ap_ku_CxPs-5&si=CBl0Xcoj2soBFQ3l')).toBe(
      'PLui6Eyny-UzyQxrCXkO2-Ap_ku_CxPs-5',
    );
    expect(playlistIdFrom('https://www.youtube.com/watch?v=abc&list=PLx')).toBe('PLx');
    expect(() => playlistIdFrom('https://www.youtube.com/watch?v=abc')).toThrow();
  });
});

describe('themeFromTitle', () => {
  it.each([
    ['Restorative Yoga', 'restorative'],
    ['Yin Yoga for Hips', 'yin'],
    ['Yoga Nidra & Sleep', 'meditation'],
    ['Guided Meditations', 'meditation'],
    ['Vinyasa Flow', 'vinyasa'],
    ['Slow Flows', 'flow'],
    ['Power Yoga', 'strength'],
    ['Morning Yoga ☀️', 'morning'],
    ['Yoga For Stress', 'stress-relief'],
    ['Total Body Yoga', 'total-body'],
    ['Yoga for Mobility', 'mobility'],
    ['Deep Stretch', 'stretch'],
    ['Bedtime Yoga', 'evening'],
    ['Yoga for Runners', 'for-runners'],
    ['Pilates Für Anfänger', 'pilates-fur-anfanger'],
    ['🧘', 'other'],
  ])('%s → %s', (title, theme) => expect(themeFromTitle(title)).toBe(theme));
});

describe('validateConfig without themes', () => {
  it('accepts entries without a theme, plain strings and full URLs', () => {
    expect(
      validateConfig({
        playlists: [{ id: 'PL1' }, 'https://youtube.com/playlist?list=PL2&si=x', { id: 'PL3', theme: 'yin' }],
      }),
    ).toEqual([{ id: 'PL1' }, { id: 'PL2' }, { id: 'PL3', theme: 'yin' }]);
  });
});
