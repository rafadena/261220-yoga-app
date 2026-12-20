import { useMemo } from 'react';
import { BUCKETS } from '../data/buckets';
import {
  EMPTY_FILTERS,
  SORTS,
  allThemes,
  filterVideos,
  isFiltered,
  lastPlayedMap,
  sortVideos,
  type SortKey,
} from '../data/library';
import { themeColor, themeLabel } from '../data/themes';
import type { Library } from '../data/types';
import { QuickPick } from '../components/QuickPick';
import { VideoCard } from '../components/VideoCard';
import { Chip } from '../components/ui';
import {
  prefsStore,
  setFilters,
  toggleBucketFilter,
  toggleThemeFilter,
  userStore,
} from '../state/user';

export function LibraryScreen({ library }: { library: Library }) {
  const user = userStore.use();
  const { filters, sort } = prefsStore.use();

  const themes = useMemo(() => allThemes(library.videos), [library.videos]);
  const filtered = useMemo(() => filterVideos(library.videos, filters, user), [library.videos, filters, user]);
  const sorted = useMemo(() => sortVideos(filtered, sort, user.history), [filtered, sort, user.history]);
  const lastPlayed = useMemo(() => lastPlayedMap(user.history), [user.history]);
  const favs = new Set(user.favourites);

  return (
    <div className="mx-auto max-w-xl px-4 pt-4 pb-28">
      <header className="flex items-baseline justify-between pt-2">
        <h1 className="text-[28px] font-bold tracking-tight text-ink">Practice</h1>
        <span className="text-[14px] text-muted tabular-nums">
          {sorted.length} of {library.videos.length - user.hidden.length} videos
        </span>
      </header>

      {library.source === 'sample' && (
        <p className="mt-3 rounded-xl border border-dashed border-line px-3 py-2.5 text-[13px] leading-snug text-muted">
          Showing sample data. Add your playlist IDs to <code>playlists.config.json</code> and run the
          sync to load your own videos.
        </p>
      )}

      <div className="mt-4">
        <QuickPick videos={filtered} />
      </div>

      <section aria-label="Filters" className="mt-5 space-y-2.5">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {themes.map((t) => (
            <Chip key={t} selected={filters.themes.includes(t)} onClick={() => toggleThemeFilter(t)} dot={themeColor(t)}>
              {themeLabel(t)}
            </Chip>
          ))}
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {BUCKETS.map((b) => (
            <Chip key={b.id} selected={filters.buckets.includes(b.id)} onClick={() => toggleBucketFilter(b.id)}>
              <span className="tabular-nums">{b.label}</span>
            </Chip>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Chip
            selected={filters.favouritesOnly}
            onClick={() => setFilters((f) => ({ ...f, favouritesOnly: !f.favouritesOnly }))}
          >
            ♥ Favourites
          </Chip>
          <label className="relative ml-auto">
            <span className="sr-only">Sort</span>
            <select
              value={sort}
              onChange={(e) => prefsStore.set((p) => ({ ...p, sort: e.target.value as SortKey }))}
              className="h-9 appearance-none rounded-full border border-line bg-card pr-8 pl-3.5 text-[15px] text-ink"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <span aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted">
              ▼
            </span>
          </label>
        </div>
      </section>

      {sorted.length ? (
        <ul className="mt-4 space-y-2.5">
          {sorted.map((v) => (
            <VideoCard key={v.id} video={v} favourite={favs.has(v.id)} lastPlayed={lastPlayed.get(v.id)} />
          ))}
        </ul>
      ) : (
        <div className="mt-10 text-center">
          <p className="text-[15px] text-muted">No videos match these filters.</p>
          {isFiltered(filters) && (
            <button
              type="button"
              onClick={() => setFilters(() => EMPTY_FILTERS)}
              className="mt-3 h-10 rounded-full bg-accent px-5 text-[15px] font-semibold text-accent-ink"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
