# Ajaia Docs — lightweight collaborative document editor

A small full-stack document editor inspired by Google Docs: create, rename, edit with rich text, autosave, import files, and share documents with other users.

**Live demo:** <ADD VERCEL URL>
**Walkthrough video:** see `VIDEO_URL.txt`

## Test accounts (mocked sign-in)
Use the **"Signed in as"** menu (top right) to switch between seeded users — no passwords:

| User | Email |
|---|---|
| Alice Johnson | alice@example.com |
| Bob Smith | bob@example.com |
| Carol Lee | carol@example.com |

**Try the sharing flow:** sign in as Alice → create a document → *Share* with Bob as **Can edit** and Carol as **Can view** → switch to Bob (appears under *Shared with me*, editable) → switch to Carol (read-only).

## Features
- Create, rename, edit, autosave (debounced) and reopen documents
- Rich text: bold, italic, underline, H1–H3, bulleted and numbered lists, undo/redo (Tiptap)
- **File import:** upload `.txt`, `.md` or `.docx` (max 2 MB) → becomes a new editable document
- **Sharing:** owner grants **viewer** or **editor** access, can remove access; owned vs shared documents are listed separately with badges
- Server-side access checks on every API route (viewers cannot save; only owners manage sharing or delete)
- Validation and clear error messages (empty/long titles, file type/size, payload size, no access)

## Tech stack
Next.js 14 (App Router, React 18) · Tiptap editor · Postgres (Neon free tier) via `@neondatabase/serverless` · Vitest · deployed on Vercel.

## Run locally
Requirements: Node 18.18+ and a Postgres connection string (a free Neon database works).

```bash
npm install
cp .env.example .env.local      # then set DATABASE_URL
npm run dev                      # http://localhost:3000
npm test                         # unit tests
```
Tables and seeded users are created automatically on the first request (`lib/db.js`), so no migration step is needed.

## Deploy (Vercel)
1. Push the repo to GitHub and import it in Vercel.
2. Add a Neon Postgres database (Vercel → Storage → Neon) or set `DATABASE_URL` manually.
3. Deploy. No paid services are required.

## Project structure
```
app/            pages (document list, editor) and API routes
  api/documents          list + create
  api/documents/[id]     read, rename/save, delete
  api/documents/[id]/share  grant / revoke access
  api/upload             file import
components/     Editor (Tiptap toolbar), SharePanel, UserSwitcher
lib/            access rules (pure), file conversion, db, mock auth
tests/          Vitest unit tests
```

## Status
- **Working end to end:** see Features above.
- **Not included (intentional):** real authentication, real-time co-editing, comments, version history, export.
- **Next 2–4 hours:** see `ARCHITECTURE.md` → *What I'd build next*.
