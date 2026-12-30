import { describe, it, expect } from "vitest";
import { shouldLogEvent, describeActivity, timeAgo, THROTTLE_MS } from "../lib/activity.js";

const now = new Date("2026-12-29T12:00:00Z");
const ago = (ms) => new Date(now.getTime() - ms);

describe("shouldLogEvent", () => {
  it("always logs one-off actions like sharing", () => expect(shouldLogEvent("shared", ago(1000), now)).toBe(true));
  it("groups repeated views within the window", () => expect(shouldLogEvent("viewed", ago(60_000), now)).toBe(false));
  it("logs a view again after the window", () => expect(shouldLogEvent("viewed", ago(THROTTLE_MS.viewed), now)).toBe(true));
  it("groups rapid autosave edits", () => expect(shouldLogEvent("edited", ago(10_000), now)).toBe(false));
  it("logs the first event of a kind", () => expect(shouldLogEvent("edited", null, now)).toBe(true));
  it("rejects unknown actions", () => expect(shouldLogEvent("deleted-everything", null, now)).toBe(false));
});

describe("describeActivity", () => {
  it("describes shares and renames", () => {
    expect(describeActivity({ action: "shared", actor: "Alice", detail: "Bob (editor)" })).toBe("Alice shared with Bob (editor)");
    expect(describeActivity({ action: "renamed", actor: "Bob", detail: "Plan" })).toBe('Bob renamed it to "Plan"');
  });
});

describe("timeAgo", () => {
  it("formats recent times", () => {
    expect(timeAgo(ago(10_000), now)).toBe("just now");
    expect(timeAgo(ago(5 * 60_000), now)).toBe("5 min ago");
    expect(timeAgo(ago(3 * 3_600_000), now)).toBe("3 h ago");
  });
});
