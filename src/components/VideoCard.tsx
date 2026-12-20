import { formatClock } from '../data/library';
import { relativeDay } from '../data/stats';
import type { Video } from '../data/types';
import { navigate } from '../router';
import { toggleFavourite } from '../state/user';
import { HeartIcon, ThemeTag, Thumb } from './ui';

export function VideoCard({
  video,
  favourite,
  lastPlayed,
}: {
  video: Video;
  favourite: boolean;
  lastPlayed?: number;
}) {
  return (
    <li className="relative flex gap-3 rounded-2xl border border-line bg-card p-2.5">
      <button
        type="button"
        onClick={() => navigate(`/play/${video.id}`)}
        className="flex min-w-0 flex-1 gap-3 text-left"
        aria-label={`Play ${video.title}, ${formatClock(video.durationSec)}`}
      >
        <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl">
          <Thumb src={video.thumbnail} themes={video.themes} className="size-full" />
          <span className="absolute right-1.5 bottom-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[12px] font-medium text-white tabular-nums">
            {formatClock(video.durationSec)}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col py-0.5 pr-8">
          <h3 className="line-clamp-2 text-[15px] leading-snug font-medium text-ink">{video.title}</h3>
          <p className="mt-0.5 truncate text-[13px] text-muted">{video.channel}</p>
          <div className="mt-auto flex flex-wrap gap-x-2.5 pt-1">
            {video.themes.map((t) => (
              <ThemeTag key={t} theme={t} />
            ))}
          </div>
          {lastPlayed !== undefined && (
            <p className="mt-0.5 text-[12px] text-muted">
              Practised {relativeDay(new Date(lastPlayed).toISOString())}
            </p>
          )}
        </div>
      </button>
      <button
        type="button"
        onClick={() => toggleFavourite(video.id)}
        aria-pressed={favourite}
        aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'}
        className={`absolute top-1.5 right-1.5 grid size-10 place-items-center rounded-full ${
          favourite ? 'text-[#c4655a]' : 'text-muted/60'
        }`}
      >
        <HeartIcon filled={favourite} />
      </button>
    </li>
  );
}
