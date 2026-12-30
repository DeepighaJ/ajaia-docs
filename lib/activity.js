// Activity log rules (pure, unit-tested).

export const ACTIONS = ["created", "imported", "viewed", "edited", "renamed", "shared", "unshared", "restored"];

/** Repeated views/edits by the same user are grouped so autosave and refreshes don't flood the log. */
export const THROTTLE_MS = { viewed: 10 * 60 * 1000, edited: 5 * 60 * 1000 };

/**
 * Should this event be recorded, given when the same user last logged the same action?
 * @param {string} action
 * @param {Date|string|null} lastSameEventAt
 */
export function shouldLogEvent(action, lastSameEventAt, now = new Date()) {
  if (!ACTIONS.includes(action)) return false;
  const window = THROTTLE_MS[action];
  if (!window || !lastSameEventAt) return true;
  const last = new Date(lastSameEventAt).getTime();
  return Number.isNaN(last) || now.getTime() - last >= window;
}

/** Human-readable sentence for an activity row. */
export function describeActivity({ action, actor, detail }) {
  const who = actor || "Someone";
  switch (action) {
    case "created": return `${who} created the document`;
    case "imported": return `${who} imported ${detail || "a file"}`;
    case "viewed": return `${who} viewed the document`;
    case "edited": return `${who} edited the content`;
    case "renamed": return `${who} renamed it to "${detail}"`;
    case "shared": return `${who} shared with ${detail}`;
    case "unshared": return `${who} removed access for ${detail}`;
    case "restored": return `${who} restored a previous version`;
    default: return `${who} ${action}`;
  }
}

/** "just now", "5 min ago", "3 h ago", or a date. */
export function timeAgo(date, now = new Date()) {
  const diff = Math.max(0, now.getTime() - new Date(date).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(date).toLocaleDateString();
}
