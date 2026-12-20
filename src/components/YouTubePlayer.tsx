import { useEffect, useRef, useState } from 'react';

/* Minimal typings for the YouTube IFrame Player API */
interface YTPlayer {
  destroy(): void;
}
interface YTNamespace {
  Player: new (
    el: HTMLElement,
    opts: {
      host?: string;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onStateChange?: (e: { data: number }) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
  PlayerState: { ENDED: 0; PLAYING: 1; PAUSED: 2 };
}
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;
function loadApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT!);
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => {
      apiPromise = null;
      reject(new Error('Could not load the YouTube player. Are you offline?'));
    };
    document.head.append(s);
  });
  return apiPromise;
}

/** Keeps the screen on while a video plays (iOS 16.4+; silently skipped elsewhere). */
function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let released = false;
    const acquire = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock
        .request('screen')
        .then((l) => {
          if (released) void l.release();
          else lock = l;
        })
        .catch(() => {});
    };
    acquire();
    document.addEventListener('visibilitychange', acquire);
    return () => {
      released = true;
      document.removeEventListener('visibilitychange', acquire);
      void lock?.release();
    };
  }, [active]);
}

export type PlayerProblem = 'not-embeddable' | 'unavailable' | 'offline';

export function YouTubePlayer({
  videoId,
  onEnded,
  onProblem,
}: {
  videoId: string;
  onEnded: () => void;
  onProblem: (p: PlayerProblem) => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  useWakeLock(playing);

  // Keep latest callbacks without re-creating the player
  const cb = useRef({ onEnded, onProblem });
  cb.current = { onEnded, onProblem };

  useEffect(() => {
    let player: YTPlayer | null = null;
    let cancelled = false;
    loadApi()
      .then((YT) => {
        if (cancelled || !mount.current) return;
        const el = document.createElement('div');
        mount.current.replaceChildren(el);
        player = new YT.Player(el, {
          host: 'https://www.youtube-nocookie.com',
          videoId,
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
          events: {
            onStateChange: (e) => {
              setPlaying(e.data === YT.PlayerState.PLAYING);
              if (e.data === YT.PlayerState.ENDED) cb.current.onEnded();
            },
            onError: (e) => {
              // 101 / 150: the owner disabled embedding. 100: removed or private.
              cb.current.onProblem(e.data === 101 || e.data === 150 ? 'not-embeddable' : 'unavailable');
            },
          },
        });
      })
      .catch(() => !cancelled && cb.current.onProblem('offline'));
    return () => {
      cancelled = true;
      setPlaying(false);
      player?.destroy();
    };
  }, [videoId]);

  return <div ref={mount} className="size-full [&>iframe]:size-full" />;
}
