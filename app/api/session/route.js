import { cookies } from "next/headers";
import { SEED_USERS } from "@/lib/db";
import { SESSION_COOKIE, getCurrentUser } from "@/lib/auth";
import { json, error } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  return json({ user: getCurrentUser() });
}

// Switch the active (mock) user.
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const user = SEED_USERS.find((u) => u.id === body.userId);
  if (!user) return error("Unknown user.", 400);
  cookies().set(SESSION_COOKIE, user.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return json({ user });
}
