import { sql, loadDocument, recordActivity } from "@/lib/db";
import { getRole, canView, canEdit, validateTitle, LIMITS } from "@/lib/access";
import { shouldSnapshot } from "@/lib/versions";
import { json, error, withUser } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = withUser(async (_req, { params }, user) => {
  const found = await loadDocument(params.id);
  const role = found && getRole(found.doc, found.shares, user.id);
  if (!found || !canView(role)) return error("Document not found or you don't have access.", 404);
  const shares = role === "owner" ? found.shares : [];
  await recordActivity(params.id, user.id, "viewed");
  return json({ document: found.doc, role, shares });
});

// Rename and/or save content.
export const PATCH = withUser(async (req, { params }, user) => {
  const found = await loadDocument(params.id);
  const role = found && getRole(found.doc, found.shares, user.id);
  if (!found || !canView(role)) return error("Document not found or you don't have access.", 404);
  if (!canEdit(role)) return error("You have view-only access to this document.", 403);

  const body = await req.json().catch(() => null);
  if (!body) return error("Invalid request body.");
  const { title, content } = body;
  if (title === undefined && content === undefined) return error("Nothing to update.");
  if (title !== undefined) {
    const err = validateTitle(title);
    if (err) return error(err);
  }
  if (content !== undefined) {
    if (typeof content !== "string") return error("Content must be a string.");
    if (Buffer.byteLength(content, "utf8") > LIMITS.contentMaxBytes) return error("Document is too large to save (1 MB limit).", 413);
  }
  const rows = await sql()`UPDATE documents SET
      title = COALESCE(${title === undefined ? null : title.trim()}, title),
      content = COALESCE(${content === undefined ? null : content}, content),
      updated_at = now(),
      updated_by = ${user.id}
    WHERE id = ${params.id} RETURNING id, title, content, updated_at`;

  // Throttled version snapshot so history stays useful without one row per keystroke.
  if (content !== undefined) {
    const last = await sql()`SELECT created_at FROM document_versions WHERE document_id = ${params.id}
                             ORDER BY created_at DESC LIMIT 1`;
    if (shouldSnapshot(last[0]?.created_at)) {
      await sql()`INSERT INTO document_versions (document_id, title, content, created_by)
                  VALUES (${params.id}, ${rows[0].title}, ${rows[0].content}, ${user.id})`;
    }
  }
  if (title !== undefined && title.trim() !== found.doc.title) await recordActivity(params.id, user.id, "renamed", title.trim());
  if (content !== undefined) await recordActivity(params.id, user.id, "edited");
  const { content: _omit, ...saved } = rows[0];
  return json({ document: saved });
});

export const DELETE = withUser(async (_req, { params }, user) => {
  const found = await loadDocument(params.id);
  const role = found && getRole(found.doc, found.shares, user.id);
  if (!found || !canView(role)) return error("Document not found or you don't have access.", 404);
  if (role !== "owner") return error("Only the owner can delete this document.", 403);
  await sql()`DELETE FROM documents WHERE id = ${params.id}`;
  return json({ ok: true });
});
