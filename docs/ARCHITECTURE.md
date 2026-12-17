# Architecture and implementation plan

StudyFlow is a single-user-oriented authenticated SPA backed by a PostgreSQL database and a small Cloudflare Worker. The UI owns curriculum editing and playback state. IndexedDB is a user-scoped write-through cache; Supabase is the cross-device durable store. The Worker is the only place YouTube credentials are read. Public GitHub imports use restricted GitHub API endpoints; no arbitrary backend URL fetches.

## Milestones and acceptance criteria
1. Foundation: account creation, sign-in, explicit device-only mode, editable course/module/lesson hierarchy, YouTube import and split preview, segment-limited playback, persistent progress.
2. Universal resources: GitHub ordered curriculum preview, notebook/Markdown reader, links, PDF and code rendering, resource library.
3. Productivity: notes and bookmarks, exercise/flashcard completion, revision, analytics, local cache, authenticated sync and export/restore.
4. Release: migration and RLS, deployment configuration, tests, README, known limitations.

## Data model
A per-owner entity record is the persistence unit. Courses, learning paths, modules, lessons, resources, notes, bookmarks, sessions, categories, flashcards and preferences are individually keyed (rather than a single account JSON). The parent ID identifies the immediate owning entity; the typed application model defines its payload. This flexible JSONB design trades strict column-level normalization for compact synchronization. Each row has a client edit timestamp and deletion tombstone; a DB function applies only newer writes, and clients download and reconcile records. Owner constraints and RLS prevent cross-owner access. A separate profile table stores public-facing account metadata (private to owner). Indexes cover owner/kind and parent. SQL does not enforce every payload relationship; frontend validation and backups validate known record shapes. Never use a service-role key in the SPA.

## Boundaries
Cloud integrations require account setup. The local-only mode is intentionally distinct from authentication. No AI, video downloads, code execution, third-party HTML execution, or hidden billing. YouTube playlist requests are chunked to avoid Worker subrequest limits. GitHub tree requests detect truncation; preview/import is editable. Video titles for duration splits are generic labels. Markdown is sanitized; notebooks only display safe saved output types. External PDFs are opened in their source site rather than arbitrary embeds. Browser activity tracking is based on player movement or active visible reading workspace. Imported external documents remain source-linked.
