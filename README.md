# StudyFlow

A personal learning platform for self-taught students. Organize your learning from playlists, long videos, repositories, notebooks, documentation, and exercises without downloading video files or paying for AI.

## Quick start (no accounts, no charges)

Requirements: Node.js 22+ (24 recommended), npm, a modern browser.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173). With no environment variables configured, StudyFlow operates in explicit **device-only mode** using IndexedDB. It isn't a cloud login; your data stays in this browser/profile. You can build courses, manually enter playlist videos, split a long video using its duration, import public GitHub repositories, read Markdown and notebooks, save notes, track progress, create flashcards, and export data.

In WSL, open the printed localhost address from your Windows browser. Keep the project in the Linux filesystem rather than a OneDrive folder.

### StudyFlow workflow

1. Click **New course**.
2. Choose YouTube playlist, Split a video, GitHub repository, or Build manually.
3. Preview the editable curriculum, then save.
4. Open a course, create modules, add or reorder lessons, start studying.
5. Mark readings/exercises as completed. The YouTube player records observed watched ranges and playback positions.
6. Add notes/bookmarks, organize learning paths, and review analytics.
7. Export a full JSON backup in Settings.

Automatic YouTube metadata requires a configured cloud account and Worker API credentials. Device mode supports manual imports. Public GitHub imports work without a key, subject to rate limits.

## Cloud configuration and deployment

Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for complete Supabase, Google/GitHub OAuth, YouTube API, Cloudflare and free-tier setup. Once configured, run:

```bash
cp .env.example .env.local
# Fill the two public Vite variables in .env.local.
npm run build
npx wrangler login
npm run deploy
```

Do not paste secrets into frontend variables. Worker secrets are set separately. The deployed website uses a free workers.dev subdomain; no paid custom domain is needed. No project is deployed or created by this archive automatically.

## Local development with cloud APIs

```bash
cp .env.example .env.local
cp .dev.vars.example .dev.vars
# Fill your own values, then:
npm run dev
# separately, after building once:
npm run build
npm run dev:worker
```

Vite proxies /api to local Wrangler on port 8787. Preview mode uses actual user-owned data, not seeded mock courses.

## Testing

```bash
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

Use `PLAYWRIGHT_CHROMIUM_PATH=/path/to/chromium` for a compatible system browser. End-to-end tests intentionally start in unconfigured device mode, so do not load a real .env.local during those tests. Before publicly using the cloud features, run the manual two-account security and integration checks listed in [docs/VERIFICATION.md](docs/VERIFICATION.md).

## Project structure

- `src/model.ts`: entity model, duration-weighted progress, study analytics, backup validation.
- `src/importers.ts`: URL parsing, playlist manual import, chapter/duration/manual video segmentation, deterministic GitHub curriculum.
- `src/store.ts`: authentication, IndexedDB persistence, synchronization, API client.
- `src/components/`: reusable UI primitives, import wizard, curriculum/course workspace, safe reader, video player.
- `src/main.tsx`: responsive app shell, routes, dashboard, resources, paths, notes, revision, analytics, settings.
- `worker/index.ts`: authenticated, rate-limited YouTube and GitHub API routes and account deletion.
- `supabase/migrations/`: PostgreSQL schema, access-mode control, RLS and sync RPC.
- `public/sw.js`: static shell offline cache; no YouTube video caching.
- `tests/`: unit and Playwright workflows.

[Architecture and milestones](docs/ARCHITECTURE.md) · [Deployment](docs/DEPLOYMENT.md) · [Verification and limitations](docs/VERIFICATION.md)

## Security and privacy

Every authenticated cloud record is keyed by the user's ID with RLS. GitHub sources and notebook outputs are untrusted; imported scripts never execute. The Reader strips raw HTML and unsafe links; only text and safe PNG/JPEG notebook outputs are supported. The account service role key, if enabled for deletion, remains a Worker secret. A sign-out clears the corresponding user's local IndexedDB cache. Device-only mode shares no data with Supabase automatically; use the export/restore feature to move it to your own cloud account.

StudyFlow is a first release, not a certified production system. Do not publish it for untrusted public signups until you have completed the cloud verification and provider policy checklist.
