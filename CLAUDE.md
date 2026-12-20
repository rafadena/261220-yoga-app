# Yoga Practice PWA

Personal iPhone PWA listing YouTube yoga videos by theme and length. See README.md for setup.

## Architecture
- **Content:** `public/videos.json` (`Library` in `src/data/types.ts`) is **generated** by `scripts/sync.ts` from the YouTube playlists in `playlists.config.json`. Never hand-edit it except to change the sample data. The committed copy is sample data (`source: "sample"`); CI overwrites it before building.
- **User state** (favourites, history, hidden, filters) lives in localStorage via `src/state/`. It must never depend on or be wiped by a library sync.
- **Logic** is pure functions in `src/data/` (filters, sorting, buckets, stats) and `scripts/sync-lib.ts`, each with Vitest tests next to it. Put new logic there, not in components.
- **UI:** React 19 + Tailwind v4. Colour tokens (`bg-card`, `text-muted`, `bg-accent`…) are CSS variables in `src/index.css` that switch for dark mode; use them, not raw colours. Hash routing in `src/router.ts`.
- **Player:** official YouTube IFrame API only (`src/components/YouTubePlayer.tsx`). No downloading or stream extraction.
- **Playlists:** `playlists.config.json` entries take an ID or share link; `theme` is optional and otherwise derived from the playlist title (`themeFromTitle` in `scripts/sync-lib.ts`).
- **Deploy:** `.github/workflows/deploy.yml` → Cloudflare Pages with wrangler, from a private repo. Served at the domain root. `BASE_PATH` is supported if a subfolder host (e.g. GitHub Pages) is ever used; use `import.meta.env.BASE_URL` for runtime asset URLs.

## Rules for every change
- `npm test` and `npm run build` pass.
- `npm run screens` passes; look at the screenshots in `screenshots/` for UI changes, in light and dark.
- Mobile-first: touch targets ≥ 40px, no hover-only features, test at iPhone width.
- In a sandbox where Playwright's browser isn't downloaded, set `CHROMIUM_PATH` to an existing Chromium binary.
