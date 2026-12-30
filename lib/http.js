import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";
import { ensureSchema } from "./db";

export const json = (data, status = 200) => NextResponse.json(data, { status });
export const error = (message, status = 400) => NextResponse.json({ error: message }, { status });

/** Wraps a route handler: ensures schema, requires a signed-in user, maps exceptions to 500. */
export function withUser(handler) {
  return async (req, ctx) => {
    try {
      await ensureSchema();
      const user = getCurrentUser();
      if (!user) return error("Please choose a user first.", 401);
      return await handler(req, ctx, user);
    } catch (e) {
      console.error(e);
      return error("Something went wrong. Please try again.", 500);
    }
  };
}
