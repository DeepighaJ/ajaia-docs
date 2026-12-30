import { sql, loadDocument } from "@/lib/db";
import { getRole, canEdit } from "@/lib/access";
import { describeActivity } from "@/lib/activity";
import { json, error, withUser } from "@/lib/http";

export const dynamic = "force-dynamic";

// Activity log (newest first). Visible to owners and editors; viewers can't see who else viewed.
export const GET = withUser(async (_req, { params }, user) => {
  const found = await loadDocument(params.id);
  const role = found && getRole(found.doc, found.shares, user.id);
  if (!found || !role) return error("Document not found or you don't have access.", 404);
  if (!canEdit(role)) return error("Only owners and editors can see activity.", 403);
  const rows = await sql()`SELECT a.id, a.action, a.detail, a.created_at, u.name AS actor
                           FROM activity a JOIN users u ON u.id = a.user_id
                           WHERE a.document_id = ${params.id}
                           ORDER BY a.created_at DESC LIMIT 100`;
  return json({ activity: rows.map((r) => ({ ...r, text: describeActivity(r) })) });
});
