export const BUCKETS = [
  { id: 'xs', label: '≤ 10 min', min: 0, max: 10 * 60 },
  { id: 's', label: '10–20', min: 10 * 60, max: 20 * 60 },
  { id: 'm', label: '20–35', min: 20 * 60, max: 35 * 60 },
  { id: 'l', label: '35–50', min: 35 * 60, max: 50 * 60 },
  { id: 'xl', label: '50+', min: 50 * 60, max: Infinity },
] as const;

export type BucketId = (typeof BUCKETS)[number]['id'];

/** Buckets are (min, max]: a video of exactly 20:00 is in "10–20". */
export function bucketOf(durationSec: number): BucketId {
  const hit = BUCKETS.find((b) => durationSec > b.min && durationSec <= b.max);
  return hit ? hit.id : BUCKETS[0].id;
}
