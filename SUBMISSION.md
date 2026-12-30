# Submission — Ajaia AI-Native Full Stack Developer Assignment
**Candidate:** Deepigha Japamony

## Links
- **Live app:** https://ajaia-docs-ten-rho.vercel.app/
- **Walkthrough video:** <https://www.loom.com/share/da32917e38e1465b962347688d384b83> (also in `VIDEO_URL.txt`)
- **Source code:** this folder (also on GitHub: <https://github.com/DeepighaJ/ajaia-docs>)

## Test accounts
Switch users from the "Signed in as" menu: Alice, Bob, Carol (no passwords).

## Included
| File / folder | What it is |
|---|---|
| `app/`, `components/`, `lib/` | Source code |
| `tests/` | Vitest unit tests (`npm test`) |
| `README.md` | Setup, run, deploy, test accounts, features |
| `ARCHITECTURE.md` | Architecture, decisions, trade-offs, next steps |
| `AI_WORKFLOW.md` | AI tools, what sped up, what I changed, verification |
| `VIDEO_URL.txt` | Walkthrough video link |
| `screenshots/` | Added live app snaps |

## Status
- **Working:** create, rename, rich-text editing, autosave, reopen; .txt/.md/.docx import; sharing with viewer/editor roles; owned vs shared lists; version history with preview and restore; activity log (who viewed/edited/shared, last edited by); export to Markdown and PDF; persistence in Postgres; validation and error handling; unit tests; live deployment.
- **Incomplete / out of scope:** image support (images in .docx imports are dropped; pasting images isn't supported), real authentication, real-time collaboration and live cursors, comments with @mentions (deprioritized for time).
- **Next 2–4 hours:** image upload and paste support via object storage, real auth, overwrite protection, version diffs, Playwright E2E test of sharing.
