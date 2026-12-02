import { describe, expect, it } from "vitest";
import { markdownToPortableText, portableTextToPlain, readingTimeMinutes, tableOfContents } from "@/lib/content/markdown";

describe("markdown to portable text", () => {
  const md = "## Why it matters\n\nSome **bold** and *italic* with `code` and [a link](https://example.com).\n\n- one\n- two\n\n### Detail\n\n```ts\nconst x = 1;\n```";
  const blocks = markdownToPortableText(md);

  it("produces headings, lists, marks, links and code blocks", () => {
    expect(blocks.map((b) => (b._type === "block" ? `${b.style}${b.listItem ? `:${b.listItem}` : ""}` : b._type))).toEqual([
      "h2",
      "normal",
      "normal:bullet",
      "normal:bullet",
      "h3",
      "codeBlock",
    ]);
    const para = blocks[1];
    if (para?._type !== "block") throw new Error("expected block");
    expect(para.children.some((c) => c.marks.includes("strong"))).toBe(true);
    expect(para.markDefs[0]?.href).toBe("https://example.com");
  });

  it("builds a table of contents and reading time", () => {
    expect(tableOfContents(blocks).map((t) => t.id)).toEqual(["why-it-matters", "detail"]);
    expect(readingTimeMinutes(portableTextToPlain(blocks))).toBe(1);
  });
});
