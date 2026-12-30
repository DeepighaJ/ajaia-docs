import { describe, it, expect } from "vitest";
import { textToHtml, markdownToHtml, fileToHtml, titleFromFilename, getExtension } from "../lib/convert.js";

describe("file conversion", () => {
  it("turns plain text into paragraphs and escapes HTML", () => {
    expect(textToHtml("Hello\n\n<b>World</b>")).toBe("<p>Hello</p><p>&lt;b&gt;World&lt;/b&gt;</p>");
  });
  it("converts markdown headings, bold and lists", () => {
    const html = markdownToHtml("# Title\n\n**bold** text\n\n- one\n- two");
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<li>one</li>");
  });
  it("does not render raw HTML from markdown", () => {
    expect(markdownToHtml("<script>alert(1)</script>")).not.toContain("<script>");
  });
  it("rejects unsupported file types", async () => {
    await expect(fileToHtml("image.png", Buffer.from(""))).rejects.toThrow(/Unsupported/);
  });
  it("derives titles and extensions from filenames", () => {
    expect(titleFromFilename("meeting-notes.md")).toBe("meeting-notes");
    expect(getExtension("Report.DOCX")).toBe(".docx");
  });
});
