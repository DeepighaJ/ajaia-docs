# Architecture note

## Goal
Ship a coherent, testable document-editing slice within a 4-hour timebox, prioritizing depth in editing, persistence and access control over breadth, then add stretch features only after the core worked end to end.

## Overview
```
Browser (Next.js pages, Tiptap editor)
   │  fetch JSON / multipart
   ▼
Next.js API routes ── lib/access.js    (pure permission rules)
   │                ├─ lib/versions.js  (snapshot throttling)
   │                ├─ lib/activity.js  (activity grouping, descriptions)
   │                └─ lib/convert.js   (txt/md/docx → HTML)
   ▼
Postgres (Neon): users · documents · shares · document_versions · activity
```

## Core design
- **Data model:** `documents(id, title, content HTML, owner_id, updated_by, timestamps)`, `shares(document_id, user_id, role viewer|editor)`, `document_versions`, `activity`, and seeded `users`.
- **Access control:** every document route loads the document and its shares and calls `getRole()`. Users without access get 404 (so document IDs cannot be probed), viewers get 403 on save, and only owners can share or delete. The rules live in a pure module so they are unit-tested independently of the database.
- **Editing:** Tiptap (ProseMirror). Content is stored as HTML so formatting round-trips exactly. Tiptap's schema normalizes HTML on load, so unsupported markup is dropped rather than rendered.
- **Saving:** debounced autosave (800 ms) with a visible status (Saved / Saving / Unsaved / Failed) and a warning before leaving with unsaved changes. Rename saves on blur or Enter.
- **File import:** `.txt` → paragraphs, `.md` → HTML via `marked` (raw HTML escaped), `.docx` → HTML via `mammoth`. Type and 2 MB size limits are enforced on the server and stated in the UI.

## Stretch features (added after the core was verified)
- **Version history:** autosave fires every ~800 ms, so a pure `shouldSnapshot()` rule limits snapshots to one per 2 minutes. Restore saves the current content first (undoable) and is limited to owners and editors; viewers can browse history. Previews render through a read-only Tiptap editor, so stored HTML is schema-sanitized.
- **Activity log:** events are recorded on the server in the API routes, not trusted from the client. Views are grouped per user per 10 minutes and edits per 5 minutes (`shouldLogEvent()`), so autosave does not flood the log. Logging failures are caught so they never break the main request. Visible to owners and editors only.
- **Export:** Markdown via `turndown` in the browser; PDF via the browser print dialog with print-only CSS (no server dependency). Underline has no Markdown equivalent and is dropped in .md export.

## Key decisions and trade-offs
| Decision | Why | Trade-off |
|---|---|---|
| Mocked sign-in with seeded users | Reviewers can test sharing in seconds without passwords | Not secure; a cookie selects the user |
| Hosted Postgres (Neon) | Free and persistent across Vercel serverless deploys (a local SQLite file would be wiped) | Requires a `DATABASE_URL` locally |
| Store content as HTML | Simplest exact round-trip with Tiptap | Harder to diff or merge than structured JSON |
| Last-write-wins saving | Real-time collaboration is out of scope for the timebox | Two editors at the same time can overwrite each other |
| Upload creates a new document | The most product-relevant import flow, with a simple mental model | No attachments on existing documents |
| Schema created automatically on first request | Zero setup steps for reviewers | Not a real migration system |

## Intentionally deprioritized
- **Image support** (pasting images and images inside .docx imports)
- **Real authentication**
- **Real-time co-editing and live cursors/presence:** needs a WebSocket service such as Liveblocks; Vercel serverless functions do not hold persistent connections
- **Comments with @mentions and tags**
- Attachments, search, pagination, and visual diffs between versions

## What I'd build next (2–4 hours)
1. **Image support:** add Tiptap's Image extension, upload pasted and imported images to object storage (e.g. Vercel Blob) and store only URLs in the document, with type and size validation, avoiding large base64 images bloating document rows.
2. **Real authentication** (e.g. email magic link) replacing the user switcher.
3. **Overwrite protection:** an optimistic-concurrency check on `updated_at`, then presence indicators.
4. **Threaded comments with @mentions and tags**, notifying mentioned users.
5. **Integration and end-to-end tests:** API tests against a test database and a Playwright test of the sharing flow.
