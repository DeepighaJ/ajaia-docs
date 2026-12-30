# AI workflow note

## Tools used
- **Claude (chat assistant):** planning, scaffolding code, writing tests, drafting documentation, and debugging help.
- **VS Code, Git/GitHub, Vercel and Neon:** where I ran, verified, versioned and deployed everything myself.
- **Claude Code:** used to spot which file made issue and did the fix and enhance features.

## Where AI materially sped up the work
- **Scoping in the first minutes:** turned the open-ended brief into a stack decision (Next.js + Tiptap + Postgres on Vercel) and a time-boxed plan, so I could start building immediately.
- **Scaffolding:** generated the initial API routes, Tiptap editor toolbar, share panel and database schema, which I then ran, tested and adjusted.
- **Tests and docs:** drafted unit tests for access rules, file conversion, version snapshots and activity logging, plus skeletons for the README and architecture note.
- **Stretch features:** once the core worked end to end, AI helped me add version history, export and an activity log quickly.

## What I changed, rejected, or decided myself
- **Feature prioritization:** I proposed exports, live cursors, comments with @mentions and tags, and an access/activity log. I chose to build only the activity log, and deliberately cut live cursors (needs a WebSocket service; Vercel serverless doesn't hold persistent connections) and comments (too large for the timebox).
- **Database setup:** I skipped Vercel's one-click Neon integration because it would have created a prefixed variable (`STORAGE_DATABASE_URL`) that didn't match the app's `DATABASE_URL`, and set the variable manually instead.
- **Storage choice:** kept hosted Postgres over SQLite after confirming Vercel's filesystem is ephemeral, so a local file would lose data.
- **Security defaults I reviewed and kept:** returning 404 (not 403) when a user has no access, escaping raw HTML in Markdown imports, and server-side permission checks on every route.

## Issues I caught
- **Version history failed to load** ("Could not load history"). I traced it by calling the API directly in the browser and checking the file tree: a route file (`versions/route.js`) hadn't been copied because Windows mishandled the `[id]` folder names. I recreated it and confirmed history loaded.
- **Small UI bug:** the history panel showed "Loading…" under an error message; I fixed the condition.
- **Missing dependency:** Markdown export failed to compile until I installed `turndown` and committed `package.json` and `package-lock.json`, so the deployment would build too.
- **Deployment not updating:** the live site didn't reflect my latest push. I compared the commit hash in Vercel's build log with GitHub, saw the new commit hadn't deployed, and triggered a deployment from `main` manually.
- **Images not supported (found in testing, not fixed due to time):** images inside .docx files are dropped and images can't be pasted into the editor, because the editor schema only includes text formatting. I documented it as a known limitation with a fix plan rather than rushing a change.

## How I verified correctness, UX and reliability
- **Automated tests:** 34 unit tests (`npm test`) covering owner/editor/viewer permissions, share and title validation, file conversion and HTML escaping, version-snapshot throttling and activity-log grouping.
- **Manual end-to-end checks,** locally and on the live deployment, with three seeded users: create → format → rename → refresh (persistence) → share as editor and viewer → confirm the editor can save and the viewer is read-only → version restore → activity entries → export.
- **Error paths:** empty title, unsupported file type, oversized file, and opening a document without access.
- **UX review:** toolbar active states, save-status indicator, owned vs shared badges, and "Last edited by" information.

## Takeaway
AI made me much faster at scaffolding and boilerplate, but the decisions about scope, setup and correctness were mine. The issues above were caught by running, testing and checking the deployed app, not by trusting generated output.
