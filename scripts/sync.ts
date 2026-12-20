/**
 * Reads the theme playlists listed in playlists.config.json through the
 * YouTube Data API v3 and writes public/videos.json.
 *
 *   YT_API_KEY=… npm run sync
 *
 * Playlists must be Public or Unlisted: an API key cannot read private ones.
 * A playlist without a "theme" in the config gets one from its title.
 * Uses about 1 quota unit per 50 videos; the free daily quota is 10,000.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { Library } from '../src/data/types';
import {
  chunk,
  mergeLibrary,
  parseIsoDuration,
  themeFromTitle,
  validateConfig,
  type Membership,
  type VideoDetails,
} from './sync-lib';

const API = 'https://www.googleapis.com/youtube/v3';
const root = new URL('..', import.meta.url);
const configPath = fileURLToPath(new URL('playlists.config.json', root));
const outPath = fileURLToPath(new URL('public/videos.json', root));

async function api<T>(path: string, params: Record<string, string>, key: string): Promise<T> {
  const url = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  // Key in a header rather than the URL, so it never shows up in logs.
  const res = await fetch(url, { headers: { 'X-goog-api-key': key } });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`YouTube API ${path} failed (${res.status}): ${body.slice(0, 400)}`);
  }
  return res.json() as Promise<T>;
}

interface PlaylistItemsPage {
  nextPageToken?: string;
  items: { snippet: { publishedAt: string; resourceId: { videoId: string } } }[];
}

interface PlaylistsPage {
  items: { id: string; snippet: { title: string; channelTitle: string } }[];
}

interface VideosPage {
  items: {
    id: string;
    snippet: {
      title: string;
      channelTitle: string;
      liveBroadcastContent: string;
      thumbnails: Record<string, { url: string } | undefined>;
    };
    contentDetails: { duration: string };
    status: { embeddable: boolean };
  }[];
}

async function main() {
  const key = process.env.YT_API_KEY;
  if (!key) throw new Error('Set YT_API_KEY (YouTube Data API v3 key).');

  const configured = validateConfig(JSON.parse(await readFile(configPath, 'utf8')));

  // Look up every playlist's title: confirms it is readable (public or
  // unlisted) and gives the theme for entries that don't name one.
  const found = new Map<string, PlaylistsPage['items'][number]>();
  for (const batch of chunk(configured.map((p) => p.id), 50)) {
    const page = await api<PlaylistsPage>('playlists', { part: 'snippet', id: batch.join(','), maxResults: '50' }, key);
    for (const item of page.items) found.set(item.id, item);
  }
  const missing = configured.filter((p) => !found.has(p.id));
  if (missing.length) {
    throw new Error(
      `Can't read ${missing.map((p) => p.id).join(', ')}. Check the ID and that the playlist is Public or Unlisted, not Private.`,
    );
  }
  const playlists = configured.map((p) => {
    const info = found.get(p.id)!;
    return { id: p.id, title: info.snippet.title, theme: p.theme ?? themeFromTitle(info.snippet.title) };
  });

  const memberships: Membership[] = [];
  for (const p of playlists) {
    let pageToken: string | undefined;
    let count = 0;
    do {
      const page: PlaylistItemsPage = await api<PlaylistItemsPage>(
        'playlistItems',
        { part: 'snippet', playlistId: p.id, maxResults: '50', ...(pageToken ? { pageToken } : {}) },
        key,
      );
      for (const item of page.items) {
        memberships.push({
          videoId: item.snippet.resourceId.videoId,
          theme: p.theme,
          addedAt: item.snippet.publishedAt,
        });
        count++;
      }
      pageToken = page.nextPageToken;
    } while (pageToken);
    console.log(`  ${p.theme.padEnd(14)} ${String(count).padStart(3)} videos  "${p.title}"`);
  }

  const ids = [...new Set(memberships.map((m) => m.videoId))];
  const details: VideoDetails[] = [];
  for (const batch of chunk(ids, 50)) {
    const page = await api<VideosPage>(
      'videos',
      { part: 'snippet,contentDetails,status', id: batch.join(','), maxResults: '50' },
      key,
    );
    for (const v of page.items) {
      const t = v.snippet.thumbnails;
      details.push({
        id: v.id,
        title: v.snippet.title,
        channel: v.snippet.channelTitle,
        durationSec: parseIsoDuration(v.contentDetails.duration),
        thumbnail: (t.medium ?? t.high ?? t.default)?.url ?? null,
        embeddable: v.status.embeddable,
        isUpcomingOrLive: v.snippet.liveBroadcastContent !== 'none',
      });
    }
  }

  const videos = mergeLibrary(memberships, details);
  const dropped = ids.length - videos.length;
  const library: Library = { generatedAt: new Date().toISOString(), source: 'youtube', videos };
  await writeFile(outPath, JSON.stringify(library, null, 2) + '\n');
  console.log(
    `Wrote ${videos.length} videos to public/videos.json` +
      (dropped ? ` (skipped ${dropped} deleted, private or live)` : ''),
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
