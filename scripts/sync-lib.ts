/** Pure helpers for scripts/sync.ts, kept separate so they can be unit-tested. */
import type { Video } from '../src/data/types';

export interface PlaylistConfig {
  /** Playlist ID, the "PL…" part of youtube.com/playlist?list=PL… */
  id: string;
  /** Theme slug every video in this playlist gets, e.g. "restorative" */
  theme: string;
}

/** ISO-8601 duration from the YouTube API ("PT1H2M3S", "P1DT2H") → seconds */
export function parseIsoDuration(iso: string): number {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso);
  if (!m) throw new Error(`Unrecognised duration: ${iso}`);
  const [, d = '0', h = '0', min = '0', s = '0'] = m;
  return +d * 86400 + +h * 3600 + +min * 60 + +s;
}

/** One playlist item as we need it: which video, which theme, when added */
export interface Membership {
  videoId: string;
  theme: string;
  addedAt: string;
}

/** Details from videos.list for one video */
export interface VideoDetails {
  id: string;
  title: string;
  channel: string;
  durationSec: number;
  thumbnail: string | null;
  embeddable: boolean;
  /** Live streams and premieres that haven't happened have no real duration */
  isUpcomingOrLive: boolean;
}

/**
 * Combine playlist memberships with video details. A video in several
 * playlists gets all their themes and the earliest addedAt. Videos without
 * details (deleted, private) and live/upcoming streams are dropped.
 */
export function mergeLibrary(memberships: Membership[], details: VideoDetails[]): Video[] {
  const byId = new Map(details.map((d) => [d.id, d]));
  const out = new Map<string, Video>();
  for (const m of memberships) {
    const d = byId.get(m.videoId);
    if (!d || d.isUpcomingOrLive || d.durationSec === 0) continue;
    const existing = out.get(m.videoId);
    if (existing) {
      if (!existing.themes.includes(m.theme)) existing.themes.push(m.theme);
      if (m.addedAt < existing.addedAt) existing.addedAt = m.addedAt;
    } else {
      out.set(m.videoId, {
        id: d.id,
        title: d.title,
        channel: d.channel,
        durationSec: d.durationSec,
        thumbnail: d.thumbnail,
        themes: [m.theme],
        addedAt: m.addedAt,
        embeddable: d.embeddable,
      });
    }
  }
  return [...out.values()].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

export function validateConfig(raw: unknown): PlaylistConfig[] {
  const list = (raw as { playlists?: unknown })?.playlists;
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error('playlists.config.json needs a non-empty "playlists" array');
  }
  return list.map((p, i) => {
    const { id, theme } = (p ?? {}) as Record<string, unknown>;
    if (typeof id !== 'string' || !id.trim()) throw new Error(`playlists[${i}].id is missing`);
    if (typeof theme !== 'string' || !/^[a-z0-9-]+$/.test(theme)) {
      throw new Error(`playlists[${i}].theme must be a lowercase slug like "restorative"`);
    }
    if (id.startsWith('PASTE_')) throw new Error(`playlists[${i}].id is still the placeholder`);
    return { id: id.trim(), theme };
  });
}
