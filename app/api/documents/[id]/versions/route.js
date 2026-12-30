import { sql, loadDocument } from "@/lib/db";
import { getRole, canView } from "@/lib/access";
import { MAX_VERSIONS_LISTED } from "@/lib/versions";
import { json, error, withUser } from "@/lib/http";

export const dynamic = "force-dynamic";

// List version snapshots (newest first). Anyone with access can view history.
export const GET = withUser(async (_req, { params }, user) => {
  const found = await loadDocument(params.id);
  const role = found && getRole(found.doc, found.shares, user.id);
  if (!found || !canView(role)) return error("Document not found or you don't have access.", 404);
  const versions = await sql()`SELECT v.id, v.title, v.created_at, u.name AS author
                               FROM document_versions v JOIN users u ON u.id = v.created_by
                               WHERE v.document_id = ${params.id}
                               ORDER BY v.created_at DESC LIMIT ${MAX_VERSIONS_LISTED}`;
  return json({ versions });
});