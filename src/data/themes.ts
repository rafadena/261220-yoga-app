/**
 * Display order and colours for known themes. Any theme slug from the
 * playlists config works; unknown ones sort after these, alphabetically,
 * and get the neutral colour. Colour is never the only cue: every dot sits
 * next to its text label.
 */
const KNOWN: Record<string, { label: string; color: string }> = {
  restorative: { label: 'Restorative', color: '#7a9e7e' },
  flow: { label: 'Flow', color: '#d08c60' },
  vinyasa: { label: 'Vinyasa', color: '#c46d5e' },
  yin: { label: 'Yin', color: '#6f8fb3' },
  meditation: { label: 'Meditation', color: '#9a86b8' },
  breathwork: { label: 'Breathwork', color: '#5fa3a3' },
  strength: { label: 'Strength', color: '#b5894a' },
  stretch: { label: 'Stretch', color: '#8fa25c' },
  'stress-relief': { label: 'Stress relief', color: '#9a86b8' },
  'total-body': { label: 'Total body', color: '#d08c60' },
  mobility: { label: 'Mobility', color: '#5fa3a3' },
  morning: { label: 'Morning', color: '#d4a743' },
  evening: { label: 'Evening', color: '#6d7a9c' },
};
const ORDER = Object.keys(KNOWN);
const NEUTRAL = '#a39e93';

export function themeLabel(slug: string): string {
  return KNOWN[slug]?.label ?? slug.replace(/[-_]/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

export function themeColor(slug: string): string {
  return KNOWN[slug]?.color ?? NEUTRAL;
}

export function compareThemes(a: string, b: string): number {
  const ia = ORDER.indexOf(a);
  const ib = ORDER.indexOf(b);
  if (ia !== -1 && ib !== -1) return ia - ib;
  if (ia !== -1) return -1;
  if (ib !== -1) return 1;
  return a.localeCompare(b);
}
