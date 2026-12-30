import { sql, recordActivity } from "@/lib/db";
import { validateTitle } from "@/lib/access";
import { json, error, withUser } from "@/lib/http";

export const dynamic = "force-dynamic";

// List documents the user owns and documents shared with them.
export const GET = withUser(async (_req, _ctx, user) => {
  const db = sql();
  const owned = await db`SELECT id, title, updated_at FROM documents
                         WHERE owner_id = ${user.id} ORDER BY updated_at DESC`;
  const shared = await db`SELECT d.id, d.title, d.updated_at, s.role, u.name AS owner_name
                          FROM shares s JOIN documents d ON d.id = s.document_id
                          JOIN users u ON u.id = d.owner_id
                          WHERE s.user_id = ${user.id} ORDER BY d.updated_at DESC`;
  return json({ owned, shared });
});

// Create a new blank document.
export const POST = withUser(async (req, _ctx, user) => {
  const body = await req.json().catch(() => ({}));
  const title = (body.title ?? "Untitled document").toString();
  const err = validateTitle(title);
  if (err) return error(err);
  const rows = await sql()`INSERT INTO documents (title, owner_id, updated_by) VALUES (${title.trim()}, ${user.id}, ${user.id})
                           RETURNING id, title`;
  await recordActivity(rows[0].id, user.id, "created");
  return json({ document: rows[0] }, 201);
});
