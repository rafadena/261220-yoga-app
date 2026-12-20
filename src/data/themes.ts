/**
 * Display order and labels for known themes. Any theme slug from the
 * playlists config works; unknown ones sort after these, alphabetically,
 * with a label made from the slug.
 */
const KNOWN: Record<string, string> = {
  restorative: 'Restorative',
  flow: 'Flow',
  vinyasa: 'Vinyasa',
  yin: 'Yin',
  meditation: 'Meditation',
  breathwork: 'Breathwork',
  'stress-relief': 'Stress relief',
  'total-body': 'Total body',
  mobility: 'Mobility',
  strength: 'Strength',
  stretch: 'Stretch',
  morning: 'Morning',
  evening: 'Evening',
};
const ORDER = Object.keys(KNOWN);

export function themeLabel(slug: string): string {
  return KNOWN[slug] ?? slug.replace(/[-_]/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

export function compareThemes(a: string, b: string): number {
  const ia = ORDER.indexOf(a);
  const ib = ORDER.indexOf(b);
  if (ia !== -1 && ib !== -1) return ia - ib;
  if (ia !== -1) return -1;
  if (ib !== -1) return 1;
  return a.localeCompare(b);
}
