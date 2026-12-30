import { sql, loadDocument, recordActivity } from "@/lib/db";
import { getRole, canView, canEdit } from "@/lib/access";
import { json, error, withUser } from "@/lib/http";

export const dynamic = "force-dynamic";

async function load(params, user) {
  const found = await loadDocument(params.id);
  const role = found && getRole(found.doc, found.shares, user.id);
  if (!found || !canView(role)) return { res: error("Document not found or you don't have access.", 404) };
  const versionId = Number.parseInt(params.versionId, 10);
  if (!Number.isInteger(versionId)) return { res: error("Invalid version.", 400) };
  const rows = await sql()`SELECT id, title, content, created_at FROM document_versions
                           WHERE id = ${versionId} AND document_id = ${params.id}`;
  if (rows.length === 0) return { res: error("Version not found.", 404) };
  return { found, role, version: rows[0] };
}

// Preview a version's content.
export const GET = withUser(async (_req, { params }, user) => {
  const { res, version } = await load(params, user);
  if (res) return res;
  return json({ version });
});

// Restore a version. The current content is snapshotted first, so a restore can be undone.
export const POST = withUser(async (_req, { params }, user) => {
  const { res, found, role, version } = await load(params, user);
  if (res) return res;
  if (!canEdit(role)) return error("You have view-only access to this document.", 403);
  const db = sql();
  await db`INSERT INTO document_versions (document_id, title, content, created_by)
           VALUES (${params.id}, ${found.doc.title}, ${found.doc.content}, ${user.id})`;
  await db`UPDATE documents SET content = ${version.content}, updated_at = now(), updated_by = ${user.id} WHERE id = ${params.id}`;
  await recordActivity(params.id, user.id, "restored");
  return json({ ok: true });
});
