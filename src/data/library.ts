import { bucketOf, type BucketId } from './buckets';
import { compareThemes } from './themes';
import type { HistoryEntry, UserState, Video } from './types';

export interface Filters {
  /** Empty = all themes. Otherwise a video matches if it has ANY selected theme. */
  themes: string[];
  /** Empty = any length. Otherwise ANY selected bucket. */
  buckets: BucketId[];
  favouritesOnly: boolean;
}

export const EMPTY_FILTERS: Filters = { themes: [], buckets: [], favouritesOnly: false };

export type SortKey = 'shortest' | 'longest' | 'newest' | 'least-practised';

export const SORTS: { id: SortKey; label: string }[] = [
  { id: 'shortest', label: 'Shortest first' },
  { id: 'longest', label: 'Longest first' },
  { id: 'newest', label: 'Recently added' },
  { id: 'least-practised', label: 'Least recently practised' },
];

export function allThemes(videos: Video[]): string[] {
  return [...new Set(videos.flatMap((v) => v.themes))].sort(compareThemes);
}

export function isFiltered(f: Filters): boolean {
  return f.themes.length > 0 || f.buckets.length > 0 || f.favouritesOnly;
}

export function filterVideos(videos: Video[], f: Filters, user: UserState): Video[] {
  const hidden = new Set(user.hidden);
  const favs = new Set(user.favourites);
  return videos.filter((v) => {
    if (hidden.has(v.id)) return false;
    if (f.favouritesOnly && !favs.has(v.id)) return false;
    if (f.themes.length && !v.themes.some((t) => f.themes.includes(t))) return false;
    if (f.buckets.length && !f.buckets.includes(bucketOf(v.durationSec))) return false;
    return true;
  });
}

/** videoId → timestamp (ms) of the most recent session */
export function lastPlayedMap(history: HistoryEntry[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const h of history) {
    const t = Date.parse(h.playedAt);
    const prev = m.get(h.videoId);
    if (prev === undefined || t > prev) m.set(h.videoId, t);
  }
  return m;
}

export function sortVideos(videos: Video[], key: SortKey, history: HistoryEntry[] = []): Video[] {
  const out = [...videos];
  const byTitle = (a: Video, b: Video) => a.title.localeCompare(b.title);
  switch (key) {
    case 'shortest':
      return out.sort((a, b) => a.durationSec - b.durationSec || byTitle(a, b));
    case 'longest':
      return out.sort((a, b) => b.durationSec - a.durationSec || byTitle(a, b));
    case 'newest':
      return out.sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt) || byTitle(a, b));
    case 'least-practised': {
      const last = lastPlayedMap(history);
      // Never practised (-Infinity) first, then oldest session first.
      const t = (v: Video) => last.get(v.id) ?? -Infinity;
      return out.sort((a, b) => t(a) - t(b) || byTitle(a, b));
    }
  }
}

/**
 * "I have N minutes": pick a video that fits. Prefers videos that use most of
 * the time (≥ 60 % of it) so "30 min" doesn't hand you a 4-minute clip; falls
 * back to anything that fits. Returns null when nothing fits.
 */
export function pickForTime(
  videos: Video[],
  maxMinutes: number,
  opts: { excludeId?: string; rng?: () => number } = {},
): Video | null {
  const rng = opts.rng ?? Math.random;
  const max = maxMinutes * 60;
  const fits = videos.filter((v) => v.durationSec <= max && v.id !== opts.excludeId);
  const good = fits.filter((v) => v.durationSec >= max * 0.6);
  const pool = good.length ? good : fits;
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)];
}

/** 754 → "12:34", 3903 → "1:05:03" */
export function formatClock(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return `${h ? `${h}:` : ''}${mm}:${String(s).padStart(2, '0')}`;
}

/** Rounded minutes, at least 1: 754 → "13 min" */
export function formatMinutes(sec: number): string {
  return `${Math.max(1, Math.round(sec / 60))} min`;
}
