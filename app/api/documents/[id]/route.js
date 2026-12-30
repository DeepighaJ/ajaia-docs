import { sql, loadDocument } from "@/lib/db";
import { getRole, canView, canEdit, validateTitle, LIMITS } from "@/lib/access";
import { json, error, withUser } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = withUser(async (_req, { params }, user) => {
  const found = await loadDocument(params.id);
  const role = found && getRole(found.doc, found.shares, user.id);
  if (!found || !canView(role)) return error("Document not found or you don't have access.", 404);
  const shares = role === "owner" ? found.shares : [];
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
      updated_at = now()
    WHERE id = ${params.id} RETURNING id, title, updated_at`;
  return json({ document: rows[0] });
});

export const DELETE = withUser(async (_req, { params }, user) => {
  const found = await loadDocument(params.id);
  const role = found && getRole(found.doc, found.shares, user.id);
  if (!found || !canView(role)) return error("Document not found or you don't have access.", 404);
  if (role !== "owner") return error("Only the owner can delete this document.", 403);
  await sql()`DELETE FROM documents WHERE id = ${params.id}`;
  return json({ ok: true });
});
