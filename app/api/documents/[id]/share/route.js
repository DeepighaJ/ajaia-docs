import { sql, loadDocument, SEED_USERS, recordActivity } from "@/lib/db";
import { getRole, canManageSharing, validateShare } from "@/lib/access";
import { json, error, withUser } from "@/lib/http";

export const dynamic = "force-dynamic";

async function ownerOnly(id, user) {
  const found = await loadDocument(id);
  const role = found && getRole(found.doc, found.shares, user.id);
  if (!found || !role) return { res: error("Document not found or you don't have access.", 404) };
  if (!canManageSharing(role)) return { res: error("Only the owner can change sharing.", 403) };
  return { found };
}

// Grant or update access: { userId, role: "viewer" | "editor" }
export const POST = withUser(async (req, { params }, user) => {
  const { res, found } = await ownerOnly(params.id, user);
  if (res) return res;
  const body = await req.json().catch(() => ({}));
  const err = validateShare({
    ownerId: found.doc.owner_id,
    targetUserId: body.userId,
    role: body.role,
    existingUserIds: SEED_USERS.map((u) => u.id),
  });
  if (err) return error(err);
  await sql()`INSERT INTO shares (document_id, user_id, role) VALUES (${params.id}, ${body.userId}, ${body.role})
              ON CONFLICT (document_id, user_id) DO UPDATE SET role = EXCLUDED.role`;
  const target = SEED_USERS.find((u) => u.id === body.userId);
  await recordActivity(params.id, user.id, "shared", `${target.name} (${body.role})`);
  const updated = await loadDocument(params.id);
  return json({ shares: updated.shares });
});

// Revoke access: { userId }
export const DELETE = withUser(async (req, { params }, user) => {
  const { res } = await ownerOnly(params.id, user);
  if (res) return res;
  const body = await req.json().catch(() => ({}));
  if (!body.userId) return error("Choose a user to remove.");
  await sql()`DELETE FROM shares WHERE document_id = ${params.id} AND user_id = ${body.userId}`;
  const removed = SEED_USERS.find((u) => u.id === body.userId);
  if (removed) await recordActivity(params.id, user.id, "unshared", removed.name);
  const updated = await loadDocument(params.id);
  return json({ shares: updated.shares });
});
