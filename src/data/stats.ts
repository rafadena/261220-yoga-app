import type { HistoryEntry, Video } from './types';

/** Local calendar day key, e.g. "2026-12-20" */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Consecutive days with at least one session, counting back from today.
 * A streak survives until the end of today: if you practised yesterday but
 * not yet today, it still counts.
 */
export function streakDays(history: HistoryEntry[], now = new Date()): number {
  const days = new Set(history.map((h) => dayKey(new Date(h.playedAt))));
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(cursor))) {
    n++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return n;
}

/** Sessions and minutes in the last 7 days (today included). */
export function lastSevenDays(history: HistoryEntry[], videos: Video[], now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6).getTime();
  const dur = new Map(videos.map((v) => [v.id, v.durationSec]));
  const recent = history.filter((h) => {
    const t = Date.parse(h.playedAt);
    return t >= start && t <= now.getTime();
  });
  const seconds = recent.reduce((sum, h) => sum + (dur.get(h.videoId) ?? 0), 0);
  return { sessions: recent.length, minutes: Math.round(seconds / 60) };
}

/** "today", "yesterday", "3 days ago", "5 weeks ago" */
export function relativeDay(iso: string, now = new Date()): string {
  const a = new Date(iso);
  const days = Math.round(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
      new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) /
      86_400_000,
  );
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 14) return `${days} days ago`;
  if (days < 60) return `${Math.round(days / 7)} weeks ago`;
  return `${Math.round(days / 30)} months ago`;
}
