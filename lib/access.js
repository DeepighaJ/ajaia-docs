// Pure access-control rules. Kept free of I/O so they are easy to unit test.

export const ROLES = ["viewer", "editor"];

/**
 * Returns the caller's role on a document: "owner", "editor", "viewer" or null (no access).
 * @param {{owner_id: string}} doc
 * @param {{user_id: string, role: string}[]} shares
 * @param {string} userId
 */
export function getRole(doc, shares, userId) {
  if (!doc || !userId) return null;
  if (doc.owner_id === userId) return "owner";
  const share = (shares || []).find((s) => s.user_id === userId);
  return share && ROLES.includes(share.role) ? share.role : null;
}

export const canView = (role) => role === "owner" || role === "editor" || role === "viewer";
export const canEdit = (role) => role === "owner" || role === "editor";
export const canManageSharing = (role) => role === "owner";

/**
 * Validates a share request. Returns an error message, or null when valid.
 */
export function validateShare({ ownerId, targetUserId, role, existingUserIds }) {
  if (!targetUserId) return "Choose a user to share with.";
  if (targetUserId === ownerId) return "You already own this document.";
  if (!ROLES.includes(role)) return "Role must be viewer or editor.";
  if (existingUserIds && !existingUserIds.includes(targetUserId)) return "That user does not exist.";
  return null;
}

export const LIMITS = { titleMax: 200, contentMaxBytes: 1_000_000, uploadMaxBytes: 2_000_000 };

/** Validates a document title. Returns an error message, or null when valid. */
export function validateTitle(title) {
  if (typeof title !== "string" || title.trim().length === 0) return "Title cannot be empty.";
  if (title.trim().length > LIMITS.titleMax) return `Title must be ${LIMITS.titleMax} characters or fewer.`;
  return null;
}
