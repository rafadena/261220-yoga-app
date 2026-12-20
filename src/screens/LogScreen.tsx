import { useMemo } from 'react';
import { formatMinutes } from '../data/library';
import { lastSevenDays, relativeDay, streakDays } from '../data/stats';
import type { Library } from '../data/types';
import { VideoCard } from '../components/VideoCard';
import { navigate } from '../router';
import { removeSession, toggleHidden, userStore } from '../state/user';

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-3 py-3">
      <p className="text-[28px] leading-none font-semibold text-ink tabular-nums">{value}</p>
      <p className="mt-1.5 text-[13px] leading-tight text-muted">{label}</p>
    </div>
  );
}

export function LogScreen({ library }: { library: Library }) {
  const user = userStore.use();
  const byId = useMemo(() => new Map(library.videos.map((v) => [v.id, v])), [library.videos]);
  const week = lastSevenDays(user.history, library.videos);
  const streak = streakDays(user.history);
  const recent = [...user.history].reverse().slice(0, 30);
  const favourites = user.favourites.map((id) => byId.get(id)).filter((v) => v !== undefined);
  const hidden = user.hidden.map((id) => byId.get(id)).filter((v) => v !== undefined);

  return (
    <div className="mx-auto max-w-xl px-4 pt-6 pb-28">
      <h1 className="text-[30px] font-extrabold tracking-tight text-ink">Log</h1>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat value={streak} label="day streak" />
        <Stat value={week.sessions} label="sessions, last 7 days" />
        <Stat value={week.minutes} label="minutes, last 7 days" />
      </div>

      <section className="mt-7">
        <h2 className="text-[17px] font-semibold text-ink">Recent sessions</h2>
        {recent.length ? (
          <ul className="mt-2 divide-y divide-line rounded-2xl border border-line bg-card">
            {recent.map((h) => {
              const v = byId.get(h.videoId);
              return (
                <li key={h.playedAt} className="flex items-center gap-3 py-2.5 pr-1 pl-3.5">
                  <button
                    type="button"
                    disabled={!v}
                    onClick={() => v && navigate(`/play/${v.id}`)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-[15px] text-ink">{v?.title ?? 'Removed video'}</p>
                    <p className="text-[13px] text-muted">
                      {relativeDay(h.playedAt)}
                      {v && ` · ${formatMinutes(v.durationSec)}`}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSession(h.playedAt)}
                    aria-label="Remove this session"
                    className="grid size-10 shrink-0 place-items-center text-[20px] text-muted"
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-[15px] text-muted">
            Nothing logged yet. Finish a video or tap “Mark as done” to log a session.
          </p>
        )}
      </section>

      {favourites.length > 0 && (
        <section className="mt-7">
          <h2 className="text-[17px] font-semibold text-ink">Favourites</h2>
          <ul className="mt-2 space-y-2.5">
            {favourites.map((v) => (
              <VideoCard key={v.id} video={v} favourite />
            ))}
          </ul>
        </section>
      )}

      {hidden.length > 0 && (
        <section className="mt-7">
          <h2 className="text-[17px] font-semibold text-ink">Hidden videos</h2>
          <ul className="mt-2 divide-y divide-line rounded-2xl border border-line bg-card">
            {hidden.map((v) => (
              <li key={v.id} className="flex items-center gap-3 py-2 pr-2 pl-3.5">
                <p className="min-w-0 flex-1 truncate text-[15px] text-ink">{v.title}</p>
                <button type="button" onClick={() => toggleHidden(v.id)} className="h-9 px-2 text-[14px] font-semibold text-link">
                  Unhide
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
