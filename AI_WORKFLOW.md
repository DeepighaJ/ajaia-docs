# AI workflow note

> Fill in the specifics from your own session. Keep what is true, delete what is not.

## Tools used
- **Claude** (chat assistant): planning, scaffolding code, reviewing logic, drafting docs.
- <Add any others you used, e.g. Claude Code / Cursor / Copilot in VS Code>

## Where AI materially sped up the work
- Turning the open-ended brief into a scoped plan and time budget in the first minutes.
- Scaffolding the Next.js API routes, Tiptap toolbar and share panel.
- Drafting unit tests for the access rules and file conversion, and the README/architecture skeletons.

## What I changed or rejected
- <Example: rejected SQLite because Vercel's filesystem is ephemeral; chose hosted Postgres.>
- <Example: changed "no access" responses from 403 to 404 so users can't probe which document IDs exist.>
- <Example: escaped raw HTML in Markdown imports instead of rendering it.>
- <Add any bug you found in generated code and how you fixed it.>

## How I verified correctness and quality
- Unit tests (`npm test`): activity-log grouping and descriptions, version snapshot throttling, export filenames, permission rules (owner/editor/viewer/no access), share validation, title validation, file conversion and HTML escaping.
- Manual end-to-end checks on the live deployment with three users: create → format → refresh (persistence) → share as editor and viewer → confirm editor can save and viewer is read-only → remove access → confirm the document disappears.
- Error paths: empty title, unsupported file type, oversized file, opening a document without access.
- UX review: toolbar active states, save-status indicator, owned vs shared badges, mobile layout.
