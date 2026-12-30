# Architecture note

## Goal
Ship a coherent, testable document-editing slice in a 4-hour timebox, prioritizing depth in editing, persistence and access control over breadth.

## Overview
```
Browser (Next.js pages, Tiptap editor)
   │  fetch JSON / multipart
   ▼
Next.js API routes ── lib/access.js (pure permission rules)
   │                └─ lib/convert.js (txt/md/docx → HTML)
   ▼
Postgres (Neon): users · documents · shares
```
- **Data model:** `documents(id, title, content HTML, owner_id, timestamps)`, `shares(document_id, user_id, role viewer|editor)`, seeded `users`.
- **Access control:** every document route loads the document + shares and calls `getRole()`. Users without access get 404 (no existence leak); viewers get 403 on save; only owners can share or delete. Rules live in a pure module so they are unit-tested independently of the database.
- **Editing:** Tiptap (ProseMirror). Content is stored as HTML so formatting round-trips exactly. Tiptap's schema normalizes HTML on load, so unsupported markup is dropped rather than rendered.
- **Saving:** debounced autosave (800 ms) with a visible status (Saved / Saving / Unsaved / Failed) and a warning before leaving with unsaved changes. Rename saves on blur/Enter.
- **Version history (stretch):** `document_versions` table. Autosave fires every ~800 ms, so a pure `shouldSnapshot()` rule throttles snapshots to one per 2 minutes. Restore snapshots the current content first (undoable) and is limited to owners/editors; viewers can browse history. Previews render through a read-only Tiptap editor so stored HTML is schema-sanitized.
- **Activity log:** `activity` table plus `documents.updated_by`. Events are recorded server-side in the API routes (not trusted from the client). Views are grouped per user per 10 min and edits per 5 min (`shouldLogEvent()`), so autosave does not flood the log. Logging failures are caught so they never break the main request. Visible to owners and editors only.
- **Export (stretch):** Markdown via `turndown` in the browser; PDF via the browser print dialog with print-only CSS (no server dependency). Underline has no Markdown equivalent and is dropped in .md export.
- **File import:** `.txt` → paragraphs, `.md` → HTML via `marked` (raw HTML escaped), `.docx` → HTML via `mammoth`. Type and 2 MB size limits are enforced server-side and stated in the UI.

## Key decisions and trade-offs
| Decision | Why | Trade-off |
|---|---|---|
| Mocked sign-in with seeded users | Lets reviewers test sharing in seconds without passwords | Not secure; a cookie selects the user |
| Hosted Postgres (Neon) | Free, persistent across Vercel serverless deploys (a local SQLite file would be wiped) | Requires a `DATABASE_URL` locally |
| Store content as HTML | Simplest exact round-trip with Tiptap | Harder to diff/merge than structured JSON |
| Last-write-wins saving | Real-time collaboration is out of scope for the timebox | Two editors at once can overwrite each other |
| Upload creates a new document | Most product-relevant import flow, simple mental model | No attachments to existing documents |
| Schema auto-created on first request | Zero setup steps for reviewers | Not a real migration system |

## Intentionally deprioritized
Real auth, real-time co-editing and live cursors/presence (needs a WebSocket service such as Liveblocks; Vercel serverless functions do not hold persistent connections), comments with @mentions and tags, attachments, pagination/search, version diffing.

## What I'd build next (2–4 hours)
1. Real authentication (e.g. email magic link) replacing the user switcher.
2. Optimistic-concurrency check (`updated_at` version) to prevent silent overwrites, then presence indicators.
3. Threaded comments with @mentions and tags (notify mentioned users), then live presence via a WebSocket service.
4. API-level integration tests against a test database, plus an end-to-end test of the share flow (Playwright).
