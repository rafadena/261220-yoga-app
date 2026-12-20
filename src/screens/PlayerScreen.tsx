import { useState } from 'react';
import { formatClock } from '../data/library';
import type { Library } from '../data/types';
import { YouTubePlayer, type PlayerProblem } from '../components/YouTubePlayer';
import { BackIcon, HeartIcon, ThemeTag, Thumb } from '../components/ui';
import { goBack } from '../router';
import { markDone, toggleFavourite, toggleHidden, userStore } from '../state/user';

const PROBLEM_TEXT: Record<PlayerProblem, string> = {
  'not-embeddable': 'The creator only allows this video to play on YouTube.',
  unavailable: 'This video is unavailable. It may have been removed or made private.',
  offline: 'The player needs an internet connection.',
};

export function PlayerScreen({ library, id }: { library: Library; id: string }) {
  const user = userStore.use();
  const video = library.videos.find((v) => v.id === id);
  const [problem, setProblem] = useState<PlayerProblem | null>(
    video && !video.embeddable ? 'not-embeddable' : null,
  );
  const [logged, setLogged] = useState(false);

  if (!video) {
    return (
      <div className="mx-auto max-w-xl p-6 text-center">
        <p className="text-muted">This video is no longer in your library.</p>
        <button type="button" onClick={goBack} className="mt-4 font-semibold text-accent">
          Back to practice
        </button>
      </div>
    );
  }

  const isSample = library.source === 'sample';
  const favourite = user.favourites.includes(video.id);
  const hidden = user.hidden.includes(video.id);
  const youtubeUrl = `https://www.youtube.com/watch?v=${video.id}`;

  const done = () => {
    markDone(video.id);
    setLogged(true);
  };

  return (
    <div className="mx-auto max-w-xl pb-10">
      <div className="flex h-12 items-center px-1">
        <button type="button" onClick={goBack} className="flex h-11 items-center gap-0.5 px-2 text-[17px] text-accent">
          <BackIcon /> Practice
        </button>
      </div>

      <div className="relative aspect-video w-full overflow-hidden bg-black sm:rounded-2xl">
        {isSample ? (
          <div className="relative size-full">
            <Thumb src={null} themes={video.themes} className="absolute inset-0" />
            <p className="absolute inset-0 grid place-items-center px-8 text-center text-[15px] font-medium text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.5)]">
              Sample video. Sync your playlists to play real videos here.
            </p>
          </div>
        ) : problem ? (
          <div className="grid size-full place-items-center bg-[#111] px-8 text-center text-white">
            <div>
              <p className="text-[15px]">{PROBLEM_TEXT[problem]}</p>
              {problem !== 'offline' && (
                <a href={youtubeUrl} className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 text-[15px] font-semibold text-black">
                  Open in YouTube
                </a>
              )}
            </div>
          </div>
        ) : (
          <YouTubePlayer videoId={video.id} onEnded={done} onProblem={setProblem} />
        )}
      </div>

      <div className="px-4 pt-4">
        <h1 className="text-[21px] leading-tight font-semibold text-ink">{video.title}</h1>
        <p className="mt-1 text-[14px] text-muted">
          {video.channel} · <span className="tabular-nums">{formatClock(video.durationSec)}</span>
        </p>
        <div className="mt-2 flex flex-wrap gap-x-3">
          {video.themes.map((t) => (
            <ThemeTag key={t} theme={t} />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-[1fr_auto] gap-2">
          <button
            type="button"
            onClick={done}
            disabled={logged}
            className="h-12 rounded-xl bg-accent text-[16px] font-semibold text-accent-ink disabled:opacity-60"
          >
            {logged ? 'Logged ✓' : 'Mark as done'}
          </button>
          <button
            type="button"
            onClick={() => toggleFavourite(video.id)}
            aria-pressed={favourite}
            aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'}
            className={`grid size-12 place-items-center rounded-xl border border-line bg-card ${favourite ? 'text-[#c4655a]' : 'text-muted'}`}
          >
            <HeartIcon filled={favourite} />
          </button>
        </div>

        <div className="mt-3 flex gap-2 text-[15px]">
          {!isSample && (
            <a href={youtubeUrl} className="flex h-11 flex-1 items-center justify-center rounded-xl border border-line bg-card text-ink">
              Open in YouTube
            </a>
          )}
          <button
            type="button"
            onClick={() => toggleHidden(video.id)}
            className="flex h-11 flex-1 items-center justify-center rounded-xl border border-line bg-card text-muted"
          >
            {hidden ? 'Show in list again' : 'Hide from list'}
          </button>
        </div>
        {!isSample && (
          <p className="mt-4 text-[13px] leading-snug text-muted">
            Keep this screen open while you practise: YouTube stops playing when the screen locks. For
            audio-only meditation, use Open in YouTube.
          </p>
        )}
      </div>
    </div>
  );
}
