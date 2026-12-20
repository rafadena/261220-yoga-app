import { useSyncExternalStore } from 'react';

/**
 * Hash routing (#/, #/play/<id>, #/log) works on any static host, including a
 * GitHub Pages subfolder, without server rewrites.
 */
export type Route = { name: 'library' } | { name: 'player'; id: string } | { name: 'log' };

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '');
  const play = /^\/play\/([\w-]+)$/.exec(path);
  if (play) return { name: 'player', id: play[1] };
  if (path === '/log') return { name: 'log' };
  return { name: 'library' };
}

function subscribe(l: () => void) {
  window.addEventListener('hashchange', l);
  return () => window.removeEventListener('hashchange', l);
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  return parseRoute(hash);
}

let navigatedInApp = false;

export function navigate(path: string) {
  navigatedInApp = true;
  location.hash = path;
}

/** Go back within the app if we came from it, else to the library. */
export function goBack() {
  if (navigatedInApp) history.back();
  else navigate('/');
}
