import { useState } from 'react';
import { formatMinutes, pickForTime } from '../data/library';
import type { Video } from '../data/types';
import { navigate } from '../router';
import { Thumb } from './ui';

const OPTIONS = [10, 20, 30, 45, 60];

/** "I have N minutes": suggests one video from the current (filtered) list. */
export function QuickPick({ videos }: { videos: Video[] }) {
  const [minutes, setMinutes] = useState<number | null>(null);
  const [pick, setPick] = useState<Video | null>(null);

  const choose = (m: number, excludeId?: string) => {
    setMinutes(m);
    setPick(pickForTime(videos, m, { excludeId }));
  };

  return (
    <section className="rounded-2xl bg-accent-soft p-3.5">
      <h2 className="text-[15px] font-semibold text-ink">I have…</h2>
      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {OPTIONS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => choose(m)}
            aria-pressed={minutes === m}
            className={`h-10 rounded-xl text-[15px] font-medium tabular-nums ${
              minutes === m ? 'bg-accent text-accent-ink' : 'bg-card text-ink'
            }`}
          >
            {m}′
          </button>
        ))}
      </div>

      {minutes !== null && (
        <div className="mt-3" aria-live="polite">
          {pick ? (
            <div className="flex items-center gap-3 rounded-xl bg-card p-2">
              <Thumb src={pick.thumbnail} themes={pick.themes} className="aspect-video w-24 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-[14px] leading-snug font-medium text-ink">{pick.title}</p>
                <p className="text-[13px] text-muted">{formatMinutes(pick.durationSec)}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <button
                  type="button"
                  onClick={() => navigate(`/play/${pick.id}`)}
                  className="h-9 rounded-lg bg-accent px-3 text-[14px] font-semibold text-accent-ink"
                >
                  Start
                </button>
                <button
                  type="button"
                  onClick={() => choose(minutes, pick.id)}
                  className="h-8 rounded-lg px-3 text-[13px] text-muted"
                >
                  Another
                </button>
              </div>
            </div>
          ) : (
            <p className="text-[14px] text-muted">
              Nothing fits in {minutes} minutes with these filters.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
