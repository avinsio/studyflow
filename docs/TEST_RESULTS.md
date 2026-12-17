# Test results — December 17, 2026

Executed in the development workspace with dependencies resolved from npm and a compatible headless Chromium.

| Check | Result |
| --- | --- |
| TypeScript type check | Passed |
| ESLint | Passed (final run) |
| Vitest unit and mocked HTTP integration | 20 passed |
| Playwright browser tests | 3 passed: manual course creation/lesson/note persistence/search; 6-hour video split into 12 lessons; mobile navigation |
| Vite production compilation | Passed (non-fatal chunk-size warning) |
| Production preview smoke test | Passed, no page errors |
| Cloudflare Wrangler deployment dry-run | Passed; Worker and assets packaged, rate-limit binding recognized |
| Actual hosted deployment, sign-in/OAuth, live provider access, cross-device sync, and remote RLS/account isolation | Not run: user-controlled cloud credentials and account configuration required |

The first browser attempt could not launch a missing system Chromium binary; a separate Chromium binary was installed and the browser tests were rerun successfully. Automated Worker integration tests use mocked provider responses, not real credentials or a live deployment.

Desktop and mobile layouts inspected via rendered browser screenshots.
