# Yoga Practice

A personal iPhone web app (PWA) for my favourite YouTube yoga videos. Filter by theme and length, get a "I have 20 minutes" suggestion, play the video in the app and keep a practice log.

The video list comes from YouTube playlists, one per theme: your own, or public ones from teachers you like. When a playlist gains a video on YouTube, it appears in the app after the next sync.

## Set it up (one time, about 20 minutes)

### 1. Choose the playlists
List them in `playlists.config.json`. Any **Public** or **Unlisted** playlist works: your own or someone else's. An API key can't read Private ones.

```json
{
  "playlists": [
    { "id": "PLui6Eyny-UzyQxrCXkO2-Ap_ku_CxPs-5" },
    { "id": "https://youtube.com/playlist?list=PL…&si=…" },
    { "id": "PL…", "theme": "restorative" }
  ]
}
```

- `id` can be the bare ID or the share link copied from YouTube.
- `theme` is optional. Without it, the sync reads the playlist's title and picks a theme from words like *restorative, yin, flow, vinyasa, meditation, nidra, breath, power, stretch, morning, bedtime*. A title with none of these becomes its own theme (e.g. "Yoga for Runners" → `for-runners`). The sync prints which theme each playlist got; set `theme` to override it.
- Themes with preset colours: `restorative`, `flow`, `vinyasa`, `yin`, `meditation`, `breathwork`, `strength`, `stretch`, `morning`, `evening` (see `src/data/themes.ts`).

### 2. Get a YouTube Data API key
Google Cloud Console → create a project → APIs & Services → enable **YouTube Data API v3** → Credentials → **Create API key**. Restrict it to the YouTube Data API v3. It's free; a sync uses a few units of the 10,000-unit daily quota.

### 3. Set up Cloudflare Pages (free; works with a private repo)
1. Create a free Cloudflare account.
2. Copy your **Account ID** from the dashboard home page (right-hand column, or under Workers & Pages).
3. My Profile → API Tokens → **Create Token** → *Create custom token*, permission **Account · Cloudflare Pages · Edit**. Copy the token.

### 4. Put the code in a private GitHub repo
1. Push this folder to a new **private** GitHub repo.
2. Repo → Settings → Secrets and variables → Actions → add three **repository secrets**: `YT_API_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
3. Actions tab → **Sync videos and deploy** → Run workflow.

The last lines of the deploy step print the site's address, normally `https://yoga-practice.pages.dev` (Cloudflare adds a suffix if that name is taken; change `PAGES_PROJECT` in `.github/workflows/deploy.yml` to pick another). It re-syncs every night and on every push. A nightly run takes about a minute of the 2,000 free Actions minutes a private repo gets per month.

The code stays private. The site itself is reachable by anyone who has the address, like an unlisted video. To lock it down, put it behind Cloudflare Access (Zero Trust, free for up to 50 people) and log in once on your phone.

### 5. Install on your iPhone
Open the address in **Safari** → Share → **Add to Home Screen**. It opens full-screen from its own icon, and the list works offline (playback needs internet).

## Day to day
- **Add a video:** save it to one of your playlists on YouTube. It shows up after the nightly sync, or straight away if you run the workflow from the Actions tab.
- **Add a playlist:** add its ID or link to `playlists.config.json` and push.
- **Favourites, log, hidden videos** are stored on the phone only (Safari storage). Removing the home-screen app deletes them.

## Develop
```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit tests
npm run screens      # iPhone-sized browser tests + screenshots in screenshots/
YT_API_KEY=… npm run sync   # pull your real playlists into public/videos.json
```

## Notes
- Videos play through YouTube's official embedded player. iOS stops it when the screen locks, so the app keeps the screen awake while playing. For audio-only practice use **Open in YouTube**.
- If a creator has turned off embedding, the app shows **Open in YouTube** instead.
