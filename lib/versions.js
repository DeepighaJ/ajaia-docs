// Version history rules (pure, unit-tested).

/** Autosave runs every ~800ms, so we only snapshot when the last one is older than this. */
export const SNAPSHOT_INTERVAL_MS = 2 * 60 * 1000;
export const MAX_VERSIONS_LISTED = 50;

/**
 * Decide whether a save should create a new version snapshot.
 * @param {Date|string|null} lastSnapshotAt time of the latest snapshot, or null if none
 * @param {Date} now
 */
export function shouldSnapshot(lastSnapshotAt, now = new Date(), intervalMs = SNAPSHOT_INTERVAL_MS) {
  if (!lastSnapshotAt) return true;
  const last = new Date(lastSnapshotAt).getTime();
  if (Number.isNaN(last)) return true;
  return now.getTime() - last >= intervalMs;
}
