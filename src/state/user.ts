import type { BucketId } from '../data/buckets';
import { EMPTY_FILTERS, type Filters, type SortKey } from '../data/library';
import type { UserState } from '../data/types';
import { createPersisted } from './persisted';

export const userStore = createPersisted<UserState>('yoga:user:v1', {
  favourites: [],
  history: [],
  hidden: [],
});

export const prefsStore = createPersisted<{ filters: Filters; sort: SortKey }>('yoga:prefs:v1', {
  filters: EMPTY_FILTERS,
  sort: 'shortest',
});

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

export function toggleFavourite(id: string) {
  userStore.set((s) => ({ ...s, favourites: toggle(s.favourites, id) }));
}

export function toggleHidden(id: string) {
  userStore.set((s) => ({ ...s, hidden: toggle(s.hidden, id) }));
}

/**
 * Log a session. Ignores a repeat for the same video within 30 minutes, so
 * pressing "Done" after the video auto-logged on finishing counts once.
 * Returns true if a new entry was written.
 */
export function markDone(videoId: string, now = new Date()): boolean {
  const last = userStore.get().history.at(-1);
  if (last && last.videoId === videoId && now.getTime() - Date.parse(last.playedAt) < 30 * 60_000) {
    return false;
  }
  userStore.set((s) => ({ ...s, history: [...s.history, { videoId, playedAt: now.toISOString() }] }));
  return true;
}

export function removeSession(playedAt: string) {
  userStore.set((s) => ({ ...s, history: s.history.filter((h) => h.playedAt !== playedAt) }));
}

export function setFilters(update: (f: Filters) => Filters) {
  prefsStore.set((p) => ({ ...p, filters: update(p.filters) }));
}

export function toggleThemeFilter(theme: string) {
  setFilters((f) => ({ ...f, themes: toggle(f.themes, theme) }));
}

export function toggleBucketFilter(id: BucketId) {
  setFilters((f) => ({ ...f, buckets: toggle(f.buckets, id) as BucketId[] }));
}
