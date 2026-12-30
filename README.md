# Ajaia Docs — lightweight collaborative document editor

A small full-stack document editor inspired by Google Docs: create, rename, edit with rich text, autosave, import files, and share documents with other users.

**Live demo:** https://ajaia-docs-ten-rho.vercel.app/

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
- **File import:** upload `.txt`, `.md` or `.docx` (max 2 MB) → becomes a new editable document (text and formatting only; images are not imported)
- **Sharing:** owner grants **viewer** or **editor** access, can remove access; owned vs shared documents are listed separately with badges
- **Version history:** automatic snapshots (at most every 2 minutes while editing), preview any version, restore (current state is saved first, so restores are undoable)
- **Activity log:** "Last edited by …" under the title, plus an Activity panel (owners/editors) showing who created, imported, viewed, edited, renamed, shared or restored the document; repeated views/edits are grouped
- **Export:** download as Markdown (.md) or Print / Save as PDF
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
## Screenshots

<img width="1600" height="852" alt="image" src="https://github.com/user-attachments/assets/4c989336-770e-4a3d-a756-2a79221700b9" />


<img width="1600" height="852" alt="image" src="https://github.com/user-attachments/assets/592a5be5-29c2-4458-aafd-034944373482" />


![alt text](image-1.png)

## Status
- **Working end to end:** see Features above.
- **Known limitation:** images are not supported yet, images inside imported .docx files are dropped, and pasting images into the editor has no effect. Text, headings, lists and basic formatting import correctly.
- **Not included (intentional):** real authentication, real-time co-editing, comments.
- **Next 2–4 hours:** see `ARCHITECTURE.md` → *What I'd build next*.
