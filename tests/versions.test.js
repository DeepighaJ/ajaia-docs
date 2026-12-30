import { describe, it, expect } from "vitest";
import { shouldSnapshot, SNAPSHOT_INTERVAL_MS } from "../lib/versions.js";
import { safeFilename } from "../lib/export.js";

describe("shouldSnapshot", () => {
  const now = new Date("2026-12-29T12:00:00Z");
  it("snapshots when there is no previous version", () => expect(shouldSnapshot(null, now)).toBe(true));
  it("skips when the last snapshot is recent", () => {
    expect(shouldSnapshot(new Date(now.getTime() - 30_000), now)).toBe(false);
  });
  it("snapshots once the interval has passed", () => {
    expect(shouldSnapshot(new Date(now.getTime() - SNAPSHOT_INTERVAL_MS), now)).toBe(true);
  });
  it("treats an invalid timestamp as no snapshot", () => expect(shouldSnapshot("not-a-date", now)).toBe(true));
});

describe("safeFilename", () => {
  it("strips characters that are invalid in filenames", () => expect(safeFilename('Q3: plan/draft?', "md")).toBe("Q3 plandraft.md"));
  it("falls back for empty titles", () => expect(safeFilename("   ", "md")).toBe("document.md"));
});
