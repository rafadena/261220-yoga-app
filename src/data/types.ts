export interface Video {
  /** YouTube video ID */
  id: string;
  title: string;
  channel: string;
  durationSec: number;
  thumbnail: string | null;
  /** Theme slugs, e.g. "restorative", "flow". One per playlist the video is in. */
  themes: string[];
  /** ISO date the video was first added to one of the playlists */
  addedAt: string;
  /** False when the creator has disabled embedding: open in YouTube instead */
  embeddable: boolean;
}

export interface Library {
  generatedAt: string;
  /** "sample" = placeholder data shipped with the repo, "youtube" = synced */
  source: 'sample' | 'youtube';
  videos: Video[];
}

export interface HistoryEntry {
  videoId: string;
  playedAt: string;
}

export interface UserState {
  favourites: string[];
  history: HistoryEntry[];
  hidden: string[];
}
