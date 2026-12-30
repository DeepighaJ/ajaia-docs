// Converts uploaded files into editor-ready HTML.
import { marked } from "marked";

export const SUPPORTED_EXTENSIONS = [".txt", ".md", ".docx"];

export function getExtension(filename = "") {
  const i = filename.lastIndexOf(".");
  return i === -1 ? "" : filename.slice(i).toLowerCase();
}

export function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Plain text -> paragraphs (blank lines separate paragraphs, single newlines become <br>). */
export function textToHtml(text) {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return "<p></p>";
  return normalized
    .split(/\n{2,}/)
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** Markdown -> HTML. Raw HTML in the markdown is escaped, not rendered. */
export function markdownToHtml(md) {
  const safe = escapeHtml(md.replace(/\r\n/g, "\n"));
  // marked keeps escaped entities as text, so headings/lists/bold still work.
  return marked.parse(safe, { async: false });
}

/** Title from filename: "meeting-notes.md" -> "meeting-notes". */
export function titleFromFilename(filename) {
  const ext = getExtension(filename);
  const base = ext ? filename.slice(0, -ext.length) : filename;
  return base.trim().slice(0, 200) || "Untitled document";
}

/**
 * Converts a file buffer to HTML based on its extension.
 * @returns {Promise<string>}
 */
export async function fileToHtml(filename, buffer) {
  const ext = getExtension(filename);
  if (ext === ".txt") return textToHtml(buffer.toString("utf8"));
  if (ext === ".md") return markdownToHtml(buffer.toString("utf8"));
  if (ext === ".docx") {
    const mammoth = (await import("mammoth")).default;
    const { value } = await mammoth.convertToHtml({ buffer });
    return value || "<p></p>";
  }
  throw new Error(`Unsupported file type. Supported: ${SUPPORTED_EXTENSIONS.join(", ")}`);
}
