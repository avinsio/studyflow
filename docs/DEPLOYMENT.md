# Deploy StudyFlow (personal free-tier use)

This guide was checked against the official provider documentation on December 17, 2026. Service terms/quotas can change. No paid upgrade is required by the code. You must create and control your own provider accounts, keys, and deployment.

## 1. Supabase

1. Go to https://supabase.com/dashboard and create a project on the Free plan. Save the database password privately; do not place it in this application.
2. Open SQL Editor and run `supabase/migrations/001_studyflow.sql` in a new database. This creates the private record tables, RLS, optional personal-only setting and sync function.
3. Project Settings → API: copy the project URL and publishable/anon key. Put them in the frontend `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

Only the publishable/anon public key belongs in Vite. Never put secret/service-role credentials in Vite.

4. Authentication → URL Configuration: set the Site URL to your exact deployed URL, then add exact redirects for both the production and local origins, including the password-reset route, e.g. `http://localhost:5173`, `http://localhost:5173/reset-password`, `https://studyflow.YOUR_SUBDOMAIN.workers.dev`, and `https://studyflow.YOUR_SUBDOMAIN.workers.dev/reset-password`. Avoid wildcard redirects.
5. Enable Email/Password and email confirmations. Built-in mail is limited to project-team addresses and 2 messages/hour; OAuth is simplest for personal use or use your own free-tier SMTP if it meets your requirements. Password reset and email verification require working mail delivery.

### Optional personal-only access
Run this SQL after replacing the example verified email with your own lowercase address (don't publish it):
```sql
update public.studyflow_access
set restricted=true, allowed_emails=array['your-verified-email@example.com']
where singleton=true;
```
Set the same email(s) in the Worker's `ALLOWED_EMAILS` secret, comma-separated. RLS and the app access gate both apply. You may also disable open signups after creating your user. This prevents unapproved user records even if they obtain a valid Supabase session.

Free tier: 500 MB database, 50,000 monthly active users, 1 GB file storage, 5 GB direct and 5 GB cached egress, two active projects, low-activity projects may be paused after a week. StudyFlow does not upload video files. Export your own backups because free plan does not include paid-plan backup guarantees.
Official: https://supabase.com/pricing ; https://supabase.com/kb/faqs/platform/free-project-pausing ; https://supabase.com/docs/guides/auth/auth-smtp

## 2. Google sign-in

Official guide: https://supabase.com/docs/guides/auth/social-login/auth-google
- Open Google Cloud Console, create a project, and configure the OAuth consent screen for your personal application.
- Create a Web application OAuth client. The authorized redirect URI is the callback copied from Supabase's Google provider panel: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`. Use your own verified origin and add yourself as a test user if using testing mode.
- Enable Google in Supabase Auth providers, paste the client ID and secret in Supabase (not Vite), and save.
- Test sign-in via your deployed domain. If an external Google consent screen is in testing mode, only approved test users may be able to authenticate.

## 3. GitHub sign-in

Official guide: https://supabase.com/docs/guides/auth/social-login/auth-github
- GitHub Settings → Developer settings → OAuth Apps → New OAuth App.
- Set homepage URL to your actual StudyFlow origin and callback to `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`.
- Copy the client ID and generate a client secret; enter both in Supabase Authentication → Sign In/Providers → GitHub.
- GitHub login is distinct from importing public repositories. No token is required for public repo access; optionally use a narrowly scoped token with public read-only access on the Worker. Never use a token with private repository access.

## 4. YouTube Data API v3

Official guides: https://developers.google.com/youtube/data/getting-started and https://developers.google.com/youtube/data/determine_quota_cost
- In Google Cloud Console enable YouTube Data API v3 in your project.
- Create a dedicated API key, restrict it to YouTube Data API v3, and store it only as a Worker secret. Do not expose it in Vite.
- The usual quota is 10,000 units/day for non-search/non-insert endpoints; import requests use playlist, playlistItems and videos list endpoints. No search API calls are needed.
- Private videos, deleted/unlisted inaccessible entries and disabled embedding cannot be bypassed. Manual import remains available.
- The current YouTube developer policy requires refreshing or deleting stored provider metadata within 30 days. See https://developers.google.com/youtube/terms/developer-policies. **Before automatic metadata imports, enable Supabase Cron (pg_cron) and apply migration 002_youtube_metadata_retention.sql.** The app removes expired metadata on cache access; the daily database job clears provider titles/descriptions/thumbnails at 29 days. Use Refresh source on a course to fetch current metadata without resetting progress. Test that schedule in the dashboard. Only user-entered information and permitted source references/learning records should be retained. No downloads, scraping, re-uploading, or offline YouTube playback.

## 5. Cloudflare Workers (free)

Official docs: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ and https://developers.cloudflare.com/workers/platform/limits/
- Create a Cloudflare account and a workers.dev subdomain. Stay on Workers Free.
- Install dependencies and build:
```bash
npm ci
npm run build
npx wrangler login
```
- Set secrets interactively:
```bash
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_ANON_KEY
npx wrangler secret put YOUTUBE_API_KEY
# optional:
npx wrangler secret put GITHUB_TOKEN
npx wrangler secret put ALLOWED_EMAILS
# optional only to enable actual account deletion:
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```
The Supabase service role key is an administrator credential that bypasses RLS. Use only the server secret, and keep it out of logs and git. The /api/account handler derives the target account from the bearer token and never accepts an arbitrary account ID.

Deploy:
```bash
npm run deploy
```

Wrangler prints your live workers.dev URL. Update Supabase's allowed redirects and site URL to match. Rebuild/redeploy any time you change Vite variables. Cloudflare Static Assets serves the React SPA with fallback routes; /api calls run through the Worker. The free plan currently lists 100,000 Worker calls per day, 10 ms CPU budget, 50 external subrequests per invocation, and static asset requests free/unmetered. Quota exhaustion returns errors; do not enable billable upgrades. Rate limits are scoped to authenticated users; the Cloudflare binding and isolate fallback limit import requests.

## 6. GitHub source control (optional)

Create a private or public empty repository under your own account:
```bash
git init
git add .
git commit -m "Initial StudyFlow application"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/studyflow.git
git push -u origin main
```
The .gitignore excludes credentials, node_modules, dist and local configuration. Double-check before pushing: `git status --short`.

Unauthenticated GitHub REST access usually has 60 requests/hour by originating IP, authenticated users generally have 5,000/hour. See https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api. For automated imports in Worker mode, restrict any GitHub token to public data.

## 7. Backup and recovery
Settings → Export all data (JSON). Keep it somewhere only you control; it contains private learning notes. Import using Restore JSON backup. The importer checks format, UUIDs, known entity types, duplicate IDs and parent references, and merges by immutable record ID rather than blindly appending. Newer client timestamps win conflicts. Export notes separately as Markdown, or progress as CSV. For device-only → cloud migration, export first, sign in, then restore the backup. There is no hidden auto-merge of a guest cache.
