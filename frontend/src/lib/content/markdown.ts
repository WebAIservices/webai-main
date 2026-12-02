/**
 * Converts the small markdown subset used by local content into Portable
 * Text, so local articles and Sanity articles share one renderer, and the
 * seed script can import local articles into Sanity unchanged.
 *
 * Supported: ## / ### headings, paragraphs, "- " and "1. " lists,
 * "> " quotes, ``` fenced code, **bold**, *italic*, `code`, [text](url).
 */

export interface PTSpan {
  _type: "span";
  _key: string;
  text: string;
  marks: string[];
}

export interface PTLinkDef {
  _type: "link";
  _key: string;
  href: string;
}

export interface PTBlock {
  _type: "block";
  _key: string;
  style: "normal" | "h2" | "h3" | "blockquote";
  listItem?: "bullet" | "number";
  level?: number;
  markDefs: PTLinkDef[];
  children: PTSpan[];
}

export interface PTCodeBlock {
  _type: "codeBlock";
  _key: string;
  language: string;
  code: string;
}

export type PortableTextBlock = PTBlock | PTCodeBlock;

function keyFactory(prefix: string) {
  let n = 0;
  return () => `${prefix}${(n++).toString(36)}`;
}

const INLINE = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)\s]+)\))/g;

/** Typographic quotes and apostrophes for prose (never applied to code). */
export function smartQuotes(text: string): string {
  return text
    .replace(/(^|[s([{—-])"/g, "$1“")
    .replace(/"/g, "”")
    .replace(/(w)'(w)/g, "$1’$2")
    .replace(/(^|[s([{])'/g, "$1‘")
    .replace(/'/g, "’");
}

function parseInline(rawText: string, nextKey: () => string): { children: PTSpan[]; markDefs: PTLinkDef[] } {
  const text = rawText.replace(/`[^`]*`|[^`]+/g, (part) => (part.startsWith("`") ? part : smartQuotes(part)));
  const children: PTSpan[] = [];
  const markDefs: PTLinkDef[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0;
    if (index > last) children.push({ _type: "span", _key: nextKey(), text: text.slice(last, index), marks: [] });
    if (match[2] !== undefined) {
      children.push({ _type: "span", _key: nextKey(), text: match[2], marks: ["strong"] });
    } else if (match[4] !== undefined) {
      children.push({ _type: "span", _key: nextKey(), text: match[4], marks: ["em"] });
    } else if (match[6] !== undefined) {
      children.push({ _type: "span", _key: nextKey(), text: match[6], marks: ["code"] });
    } else if (match[8] !== undefined && match[9] !== undefined) {
      const linkKey = nextKey();
      markDefs.push({ _type: "link", _key: linkKey, href: match[9] });
      children.push({ _type: "span", _key: nextKey(), text: match[8], marks: [linkKey] });
    }
    last = index + match[0].length;
  }
  if (last < text.length) children.push({ _type: "span", _key: nextKey(), text: text.slice(last), marks: [] });
  if (children.length === 0) children.push({ _type: "span", _key: nextKey(), text: "", marks: [] });
  return { children, markDefs };
}

export function markdownToPortableText(markdown: string, keyPrefix = "k"): PortableTextBlock[] {
  const nextKey = keyFactory(keyPrefix);
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: PortableTextBlock[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const { children, markDefs } = parseInline(paragraph.join(" ").trim(), nextKey);
    blocks.push({ _type: "block", _key: nextKey(), style: "normal", markDefs, children });
    paragraph = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      flushParagraph();
      const language = trimmed.slice(3).trim() || "text";
      const code: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        code.push(lines[i] ?? "");
        i++;
      }
      blocks.push({ _type: "codeBlock", _key: nextKey(), language, code: code.join("\n") });
      continue;
    }

    if (trimmed === "") {
      flushParagraph();
      continue;
    }

    const heading = /^(#{2,3})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flushParagraph();
      const { children, markDefs } = parseInline(heading[2] ?? "", nextKey);
      blocks.push({ _type: "block", _key: nextKey(), style: heading[1] === "##" ? "h2" : "h3", markDefs, children });
      continue;
    }

    const bullet = /^[-*]\s+(.*)$/.exec(trimmed);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(trimmed);
    if (bullet || numbered) {
      flushParagraph();
      const { children, markDefs } = parseInline((bullet?.[1] ?? numbered?.[1]) || "", nextKey);
      blocks.push({
        _type: "block",
        _key: nextKey(),
        style: "normal",
        listItem: bullet ? "bullet" : "number",
        level: 1,
        markDefs,
        children,
      });
      continue;
    }

    const quote = /^>\s?(.*)$/.exec(trimmed);
    if (quote) {
      flushParagraph();
      const { children, markDefs } = parseInline(quote[1] ?? "", nextKey);
      blocks.push({ _type: "block", _key: nextKey(), style: "blockquote", markDefs, children });
      continue;
    }

    paragraph.push(trimmed);
  }
  flushParagraph();
  return blocks;
}

/** Plain text of a Portable Text document (for reading time and search). */
export function portableTextToPlain(blocks: PortableTextBlock[]): string {
  return blocks
    .map((b) => (b._type === "codeBlock" ? b.code : b.children.map((c) => c.text).join("")))
    .join("\n\n");
}

export function readingTimeMinutes(text: string, wordsPerMinute = 230): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMinute));
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

export interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

export function tableOfContents(blocks: PortableTextBlock[]): TocEntry[] {
  const seen = new Map<string, number>();
  const toc: TocEntry[] = [];
  for (const block of blocks) {
    if (block._type !== "block" || (block.style !== "h2" && block.style !== "h3")) continue;
    const text = block.children.map((c) => c.text).join("");
    const base = slugifyHeading(text) || "section";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    toc.push({ id: count ? `${base}-${count}` : base, text, level: block.style === "h2" ? 2 : 3 });
  }
  return toc;
}
