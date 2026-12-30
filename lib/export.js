// Client-side export helpers.

/** Safe filename from a document title. */
export function safeFilename(title, ext) {
  const base = (title || "document").replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").trim().slice(0, 100) || "document";
  return `${base}.${ext}`;
}

export async function htmlToMarkdown(html) {
  const TurndownService = (await import("turndown")).default;
  const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced" });
  return td.turndown(html || "");
}

export function downloadText(text, filename, type = "text/markdown") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
