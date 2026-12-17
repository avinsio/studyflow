# Verification and release boundaries

## What is implemented
- React + TypeScript + Vite + Tailwind CSS, Lucide, React Router, Dexie, Supabase JS, Recharts, KaTeX, safe Markdown reader and notebook JSON viewer.
- Original responsive UI; local-only mode is usable without any credentials.
- Course/module/lesson CRUD, manual mixed courses, YouTube playlist pagination and batching via Worker, chapter/fixed/manual-start segmentation (each segment's end is the next boundary), preview, split/merge segments, segment player, watched ranges and position.
- Public repository import by root, branch, directory or file, README link ordering, excluded artifact patterns, code/Markdown/notebook viewing, source attribution, README-linked YouTube video lessons and source refresh.
- Notes, bookmarks, resource library, favorites/archive, learning paths, search, basic exercises and manual flashcards, progress and analytics.
- Supabase OAuth/email setup, protected cloud routes, private RLS, authenticated sync, optional approved accounts, backup/restore and deletion integration.

## Cloud verification (must run before public deployment)
1. Apply the SQL in a fresh Supabase project; enable the providers and URLs described in DEPLOYMENT.md.
2. Create two accounts A and B. Using A, create one course, note, progress record, and study session. As B, verify none appear. Attempt a REST SELECT/UPDATE/INSERT for A's user ID using B's access token; RLS must reject or return no rows. Test unauthenticated SELECT/INSERT and RPC calls.
3. Enable restricted access with A's email only; confirm B cannot open the cloud workspace or write data. Ensure the Worker secret contains the same allowlist. Disable unrestricted public signup if desired.
4. Sign in using Google, GitHub, email confirmation and password reset. Verify redirects to exact deployed URL and logout removes A's local cache.
5. Import a public YouTube playlist with >50 items, invalid/private/deleted entries and a long video with and without chapters. Play a segment, seek forward, replay an interval and test that only observed ranges count. Verify no YouTube credentials are in network requests to the frontend source.
6. Import a small public repository with a nested Markdown file, relative image and an ipynb containing saved outputs. Verify raw HTML scripts and notebook code do not execute, unsupported output types are ignored, and arbitrary Worker routes fail.
7. Across two devices with A signed in, create data, wait for cloud sync, continue on the other. Disconnect network in an already-open app, edit a note; then reconnect and verify sync. Test an edit conflict; newer timestamp wins (close approximations and clock skew can create surprising results).
8. Backup from A and restore to a test account. Verify matching UUIDs do not duplicate records. Test account deletion only after setting the server role secret; confirm user and cascaded records are removed.
9. Confirm quota limits in each provider's dashboards. Do not turn on billing upgrades.
10. Verify provider terms/retention policy, licensing and accessibility before treating this as production-ready.

## Scope and limitations
- External OAuth, live YouTube/GitHub network integration, remote database policies, cross-device sync and live deployment require user-controlled accounts. The actual credentialed service and multi-account tests have not been run in the development environment.
- The database uses separate per-entity records with typed JSONB payloads instead of a fully column-normalized schema; parent links are application-managed. This was selected to simplify offline synchronization. Use stronger per-kind constraints if extending to many users.
- Synchronization uses per-record last-write-wins, not a CRDT. Concurrent changes from two devices may conflict, and account restoration preserves newer timestamps. Individual cache filenames are isolated by account, but local content is not cryptographically encrypted. Device-only notes are not a secure vault.
- The importer cannot infer the pedagogical order of every GitHub repository, or reproduce unsupported notebook interactive output. Very large or truncated repositories need narrowing/manual curation. Relative links can be opened outside the app, PDFs use external reader links, and no imported code is executed. There is no notebook kernel, no AI generation.
- GitHub repository link ordering is deterministic and may need manual adjustment. Markdown is sanitized and code rendered safely; syntax highlighted code and saved text/image/table outputs use trusted rendering primitives; interactive HTML widgets and newly executed outputs are not supported.
- Study time is approximate. Video tracking samples the player, clamps segments, merges overlapping observed ranges, and excludes large jumps and hidden tabs. Manual marking complete overrides measured progress. Reading time is estimated from visible, recently active workspace intervals. Short engagement and seek sampling have limits.
- Offline shell/cache is best-effort: only previously loaded static assets, indexed content, pending records can be used. Third-party video and unsupported external reading content are not available offline.
- Automatic video metadata import tags provider-derived fields for 29-day expiry. The app expires these fields when the cache is opened/refreshed; migration 002 schedules database expiry. Install and test that migration before using automatic imports. The Refresh source action restores current metadata on demand. Offline caches or exported backups outside the app cannot be remotely purged; review provider terms before deployment and avoid retaining stale metadata.
- Provider quota handling intentionally stops or requests manual input. Worker limiter scope is not a complete DDoS protection system.
- Browser/device-only mode explicitly isn't authentication. Account login is available only after connecting Supabase. The UI uses custom shadcn-style reusable components with Radix dialog and class-variance-authority; it does not include the entire shadcn registry.
- No paid plans, credentials, or deployments are preconfigured. Free limits are subject to change, and external custom email delivery may have its own limits.
