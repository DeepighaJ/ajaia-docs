// Mocked authentication: the current user is chosen from seeded accounts and kept in a cookie.
// This keeps the sharing model testable without building real sign-in (documented trade-off).
import { cookies } from "next/headers";
import { SEED_USERS } from "./db";

export const SESSION_COOKIE = "ajaia_uid";

export function getCurrentUser() {
  const id = cookies().get(SESSION_COOKIE)?.value;
  return SEED_USERS.find((u) => u.id === id) || null;
}
