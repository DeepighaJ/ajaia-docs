import { neon } from "@neondatabase/serverless";
import { shouldLogEvent } from "./activity";

export const SEED_USERS = [
  { id: "alice", name: "Alice Johnson", email: "alice@example.com" },
  { id: "bob", name: "Bob Smith", email: "bob@example.com" },
  { id: "carol", name: "Carol Lee", email: "carol@example.com" },
];

let sqlClient;
export function sql() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. See README.");
  if (!sqlClient) sqlClient = neon(process.env.DATABASE_URL);
  return sqlClient;
}

let schemaReady = false;
/** Creates tables and seeds users on first use (idempotent). */
export async function ensureSchema() {
  if (schemaReady) return;
  const db = sql();
  await db`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE)`;
  await db`CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '<p></p>',
    owner_id TEXT NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
  await db`CREATE TABLE IF NOT EXISTS shares (
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id),
    role TEXT NOT NULL CHECK (role IN ('viewer','editor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (document_id, user_id))`;
  await db`CREATE TABLE IF NOT EXISTS document_versions (
    id SERIAL PRIMARY KEY,
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_by TEXT NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
  await db`CREATE INDEX IF NOT EXISTS idx_versions_doc ON document_versions(document_id, created_at DESC)`;
  await db`ALTER TABLE documents ADD COLUMN IF NOT EXISTS updated_by TEXT REFERENCES users(id)`;
  await db`CREATE TABLE IF NOT EXISTS activity (
    id SERIAL PRIMARY KEY,
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id),
    action TEXT NOT NULL,
    detail TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
  await db`CREATE INDEX IF NOT EXISTS idx_activity_doc ON activity(document_id, created_at DESC)`;
  for (const u of SEED_USERS) {
    await db`INSERT INTO users (id, name, email) VALUES (${u.id}, ${u.name}, ${u.email})
             ON CONFLICT (id) DO NOTHING`;
  }
  schemaReady = true;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (id) => typeof id === "string" && UUID_RE.test(id);

/** Loads a document plus its shares, or null. */
export async function loadDocument(id) {
  if (!isUuid(id)) return null;
  const db = sql();
  const docs = await db`SELECT d.*, u.name AS owner_name, e.name AS updated_by_name FROM documents d
                        JOIN users u ON u.id = d.owner_id
                        LEFT JOIN users e ON e.id = d.updated_by WHERE d.id = ${id}`;
  if (docs.length === 0) return null;
  const shares = await db`SELECT s.user_id, s.role, u.name, u.email FROM shares s
                          JOIN users u ON u.id = s.user_id WHERE s.document_id = ${id}
                          ORDER BY u.name`;
  return { doc: docs[0], shares };
}

/**
 * Records an activity event. Views and edits are throttled per user (see lib/activity.js).
 * Logging failures never break the main request.
 */
export async function recordActivity(documentId, userId, action, detail = null) {
  try {
    const db = sql();
    const last = await db`SELECT created_at FROM activity
                          WHERE document_id = ${documentId} AND user_id = ${userId} AND action = ${action}
                          ORDER BY created_at DESC LIMIT 1`;
    if (!shouldLogEvent(action, last[0]?.created_at)) return;
    await db`INSERT INTO activity (document_id, user_id, action, detail)
             VALUES (${documentId}, ${userId}, ${action}, ${detail})`;
  } catch (e) {
    console.error("activity log failed", e);
  }
}
