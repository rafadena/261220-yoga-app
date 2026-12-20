import { useSyncExternalStore } from 'react';

/**
 * A tiny localStorage-backed store. Everything personal (favourites, history,
 * filters) lives on the phone only; a library sync never touches it.
 */
export function createPersisted<T>(key: string, initial: T) {
  let value: T = read();
  const listeners = new Set<() => void>();

  function read(): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      return initial;
    }
  }

  function set(update: T | ((prev: T) => T)) {
    value = typeof update === 'function' ? (update as (p: T) => T)(value) : update;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or disabled: keep working in memory */
    }
    listeners.forEach((l) => l());
  }

  function subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  }

  function use(): T {
    return useSyncExternalStore(subscribe, () => value);
  }

  return { get: () => value, set, use };
}
