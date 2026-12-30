import { sql, recordActivity } from "@/lib/db";
import { LIMITS } from "@/lib/access";
import { fileToHtml, getExtension, titleFromFilename, SUPPORTED_EXTENSIONS } from "@/lib/convert";
import { json, error, withUser } from "@/lib/http";

export const dynamic = "force-dynamic";

// Upload a .txt, .md or .docx file and turn it into a new editable document.
export const POST = withUser(async (req, _ctx, user) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") return error("Please choose a file to upload.");
  if (!SUPPORTED_EXTENSIONS.includes(getExtension(file.name))) {
    return error(`Unsupported file type. Supported: ${SUPPORTED_EXTENSIONS.join(", ")}`, 415);
  }
  if (file.size > LIMITS.uploadMaxBytes) return error("File is too large (2 MB limit).", 413);

  let html;
  try {
    html = await fileToHtml(file.name, Buffer.from(await file.arrayBuffer()));
  } catch (e) {
    return error("Could not read that file. Is it a valid " + getExtension(file.name) + " file?", 422);
  }
  const rows = await sql()`INSERT INTO documents (title, content, owner_id, updated_by)
                           VALUES (${titleFromFilename(file.name)}, ${html}, ${user.id}, ${user.id}) RETURNING id, title`;
  await recordActivity(rows[0].id, user.id, "imported", file.name);
  return json({ document: rows[0] }, 201);
});
