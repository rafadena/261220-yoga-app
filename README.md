# Yoga Practice

A personal iPhone web app (PWA) for my favourite YouTube yoga videos. Filter by theme and length, get a "I have 20 minutes" suggestion, play the video in the app and keep a practice log.

The video list comes from YouTube playlists, one per theme. Save a video to `Yoga · Flow` on YouTube and it appears in the app after the next sync.

## Set it up (one time, about 20 minutes)

### 1. Make the theme playlists on YouTube
Create one playlist per theme, e.g. `Yoga · Restorative`, `Yoga · Flow`, `Yoga · Yin`, `Yoga · Meditation`, `Yoga · Strength`.
Set each to **Unlisted** (an API key can't read Private playlists). A video can be in several.

Copy each playlist's ID, the part after `list=` in its URL, into `playlists.config.json`:

```json
{ "id": "PLxxxxxxxxxxxxxxxx", "theme": "restorative" }
```

Themes are lowercase slugs. `restorative`, `flow`, `vinyasa`, `yin`, `meditation`, `breathwork`, `strength`, `stretch`, `morning` and `evening` have colours set in `src/data/themes.ts`; any other slug works too.

### 2. Get a YouTube Data API key
Google Cloud Console → create a project → APIs & Services → enable **YouTube Data API v3** → Credentials → **Create API key**. Restrict it to the YouTube Data API v3. It's free; a sync uses a few units of the 10,000-unit daily quota.

### 3. Put it on GitHub and turn on Pages
1. Push this folder to a new GitHub repo. GitHub Pages needs a **public** repo on a free account. The repo only holds code and playlist IDs; your key stays in a secret.
2. Repo → Settings → Secrets and variables → Actions → **New repository secret**: name `YT_API_KEY`, value your key.
3. Repo → Settings → Pages → Source: **GitHub Actions**.
4. Actions tab → **Sync videos and deploy** → Run workflow.

The site appears at `https://<your-username>.github.io/<repo-name>/`. It re-syncs every night and on every push.

### 4. Install on your iPhone
Open the URL in **Safari** → Share → **Add to Home Screen**. It opens full-screen from its own icon, and the list works offline (playback needs internet).

## Day to day
- **Add a video:** save it to one of the theme playlists on YouTube. It shows up after the nightly sync, or straight away if you run the workflow from the Actions tab.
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
