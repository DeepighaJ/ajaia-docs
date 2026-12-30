import { describe, it, expect } from "vitest";
import { getRole, canView, canEdit, canManageSharing, validateShare, validateTitle } from "../lib/access.js";

const doc = { owner_id: "alice" };
const shares = [{ user_id: "bob", role: "editor" }, { user_id: "carol", role: "viewer" }];

describe("getRole", () => {
  it("identifies the owner", () => expect(getRole(doc, shares, "alice")).toBe("owner"));
  it("returns the shared role", () => {
    expect(getRole(doc, shares, "bob")).toBe("editor");
    expect(getRole(doc, shares, "carol")).toBe("viewer");
  });
  it("denies users without a share", () => expect(getRole(doc, shares, "dave")).toBeNull());
  it("ignores unknown roles", () => expect(getRole(doc, [{ user_id: "eve", role: "admin" }], "eve")).toBeNull());
});

describe("permissions", () => {
  it("viewers can view but not edit or share", () => {
    expect(canView("viewer")).toBe(true);
    expect(canEdit("viewer")).toBe(false);
    expect(canManageSharing("viewer")).toBe(false);
  });
  it("editors can edit but not manage sharing", () => {
    expect(canEdit("editor")).toBe(true);
    expect(canManageSharing("editor")).toBe(false);
  });
  it("only owners manage sharing", () => expect(canManageSharing("owner")).toBe(true));
  it("no role means no access", () => expect(canView(null)).toBe(false));
});

describe("validateShare", () => {
  const base = { ownerId: "alice", existingUserIds: ["alice", "bob", "carol"] };
  it("accepts a valid share", () => expect(validateShare({ ...base, targetUserId: "bob", role: "viewer" })).toBeNull());
  it("rejects sharing with yourself", () => expect(validateShare({ ...base, targetUserId: "alice", role: "viewer" })).toMatch(/already own/));
  it("rejects invalid roles", () => expect(validateShare({ ...base, targetUserId: "bob", role: "owner" })).toMatch(/Role/));
  it("rejects unknown users", () => expect(validateShare({ ...base, targetUserId: "zed", role: "editor" })).toMatch(/does not exist/));
});

describe("validateTitle", () => {
  it("rejects empty titles", () => expect(validateTitle("   ")).toMatch(/empty/));
  it("rejects very long titles", () => expect(validateTitle("x".repeat(201))).toMatch(/200/));
  it("accepts normal titles", () => expect(validateTitle("Q3 plan")).toBeNull());
});
