import { parseHTML } from "linkedom";
import { Readability } from "@mozilla/readability";
import type { Block } from "@shared/schema";

export interface ExtractedArticle {
  title: string;
  byline?: string;
  siteName?: string;
  lang?: string;
  imageUrl?: string;
  /** The page's own one-line description, used when no AI summary exists. */
  excerpt?: string;
  blocks: Block[];
}

/**
 * The few DOM features this file reads. The server runs on the Workers runtime, which has no
 * browser DOM, so linkedom builds the tree and these types describe it.
 */
interface Element {
  tagName: string;
  textContent: string | null;
  children: ArrayLike<Element>;
  getAttribute(name: string): string | null;
  querySelector(selector: string): Element | null;
  querySelectorAll(selector: string): ArrayLike<Element>;
}
interface Document {
  body: Element;
  documentElement: Element | null;
  querySelector(selector: string): Element | null;
}

const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

const HEADINGS: Record<string, Block["type"]> = { H1: "h2", H2: "h2", H3: "h3", H4: "h3", H5: "h3", H6: "h3" };

/** No page gets more than this many blocks, and no block more than this much text. */
export const MAX_BLOCKS = 2000;
export const MAX_BLOCK_CHARS = 20000;

/** An address resolved against the page's own; only http and https count (no data:, javascript: or file:). */
export function absolute(src: string | null | undefined, base: string): string | undefined {
  if (!src) return undefined;
  try {
    const url = new URL(src.trim(), base);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The page's preview image from its raw HTML, when the page could not be parsed as an article: og:image,
 * then twitter:image, with the attributes in either order, resolved against the page address.
 */
export function findMetaImage(html: string, base: string): string | undefined {
  const found: Record<string, string> = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
    if (key !== "og:image" && key !== "twitter:image") continue;
    const content = /\bcontent\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
    if (content && !found[key]) found[key] = content;
  }
  return absolute(found["og:image"], base) ?? absolute(found["twitter:image"], base);
}

/** Walk Readability's cleaned HTML and keep only the reading blocks, in order. */
function toBlocks(root: Element, base: string): Block[] {
  const blocks: Block[] = [];

  const walk = (el: Element) => {
    for (const child of Array.from(el.children)) {
      if (blocks.length >= MAX_BLOCKS) return;
      const tag = child.tagName;
      if (HEADINGS[tag]) {
        const text = tidy(child.textContent || "");
        if (text) blocks.push({ type: HEADINGS[tag], text });
      } else if (tag === "P") {
        const img = child.querySelector("img");
        const text = tidy(child.textContent || "");
        // A short paragraph that is all bold is a subheading on many sites.
        const bold = tidy(Array.from(child.querySelectorAll("strong, b")).map((b) => b.textContent || "").join(" "));
        if (text && bold === text && text.length < 140 && !/[.!:]$/.test(text)) blocks.push({ type: "h3", text });
        else if (text) blocks.push({ type: "p", text });
        else if (img) {
          const src = absolute(img.getAttribute("src"), base);
          if (src) blocks.push({ type: "img", text: tidy(img.getAttribute("alt") || ""), src });
        }
      } else if (tag === "BLOCKQUOTE") {
        const paras = Array.from(child.querySelectorAll("p"));
        if (paras.length > 1) {
          for (const p of paras) {
            const text = tidy(p.textContent || "");
            if (text) blocks.push({ type: "quote", text });
          }
        } else {
          const text = tidy(child.textContent || "");
          if (text) blocks.push({ type: "quote", text });
        }
      } else if (tag === "UL" || tag === "OL") {
        for (const li of Array.from(child.children)) {
          if (li.tagName !== "LI") continue;
          const text = tidy(li.textContent || "");
          if (text) blocks.push({ type: "li", text });
        }
      } else if (tag === "PRE") {
        const text = (child.textContent || "").replace(/\s+$/g, "");
        if (text.trim()) blocks.push({ type: "pre", text });
      } else if (tag === "FIGURE" || tag === "IMG") {
        const img = tag === "IMG" ? child : child.querySelector("img");
        const src = absolute(img?.getAttribute("src") ?? null, base);
        const caption = tidy(child.querySelector("figcaption")?.textContent || img?.getAttribute("alt") || "");
        if (src) blocks.push({ type: "img", text: caption, src });
      } else if (tag === "TABLE" || tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") {
        continue;
      } else if (child.children.length > 0) {
        walk(child);
      } else {
        const text = tidy(child.textContent || "");
        if (text.length > 40) blocks.push({ type: "p", text });
      }
    }
  };

  walk(root);
  return blocks.slice(0, MAX_BLOCKS).map((b) => (b.text.length > MAX_BLOCK_CHARS ? { ...b, text: b.text.slice(0, MAX_BLOCK_CHARS) } : b));
}

function parse(html: string, url: string): Document {
  // A DOM without a browser: scripts never run, styles are never computed.
  const { document } = parseHTML(html);
  // Readability resolves the page's relative links against these.
  Object.defineProperty(document, "baseURI", { value: url });
  Object.defineProperty(document, "documentURI", { value: url });
  return document as unknown as Document;
}

export function extractArticle(html: string, url: string): ExtractedArticle | null {
  try {
    return extract(html, url);
  } catch (error) {
    console.error(`[Extract] Readability failed for ${url}:`, error);
    return null;
  }
}

function extract(html: string, url: string): ExtractedArticle | null {
  const document = parse(html, url);
  const ogImage =
    document.querySelector('meta[property="og:image"]')?.getAttribute("content") ||
    document.querySelector('meta[name="twitter:image"]')?.getAttribute("content") ||
    undefined;
  const lang = document.documentElement?.getAttribute("lang") || undefined;

  // Readability's types name the browser's Document; linkedom's tree is what it reads at run time.
  const parsed = new Readability(document as never, { charThreshold: 200 }).parse();
  if (!parsed || !parsed.content) return null;

  const articleDoc = parse(`<!doctype html><html><body>${parsed.content}</body></html>`, url);
  const blocks = toBlocks(articleDoc.body, url);
  if (blocks.filter((b) => b.type !== "img").length === 0) return null;

  // Readability repeats the title as the first heading on many sites.
  const title = tidy(parsed.title || "");
  if (blocks[0] && blocks[0].type !== "p" && blocks[0].text === title) blocks.shift();

  return {
    title,
    byline: parsed.byline ? tidy(parsed.byline) : undefined,
    siteName: parsed.siteName ? tidy(parsed.siteName) : undefined,
    lang: parsed.lang || lang,
    imageUrl: absolute(ogImage ?? null, url),
    excerpt: parsed.excerpt ? tidy(parsed.excerpt) : undefined,
    blocks,
  };
}

/** Plain text (uploads, PDFs, old saves): paragraphs are separated by blank lines. */
export function blocksFromText(text: string): Block[] {
  const parts = text.split(/\n\s*\n/).map(tidy).filter(Boolean);
  if (parts.length > 1) return parts.map((t) => ({ type: "p" as const, text: t }));
  // One long run with no breaks: cut it into paragraphs of about five sentences.
  const sentences = tidy(text).match(/[^.!?؟]+[.!?؟]+["'”’)]*\s*|[^.!?؟]+$/g) || [];
  const blocks: Block[] = [];
  for (let i = 0; i < sentences.length; i += 5) {
    const t = tidy(sentences.slice(i, i + 5).join(" "));
    if (t) blocks.push({ type: "p", text: t });
  }
  return blocks;
}

export function blocksToText(blocks: Block[]): string {
  return blocks.filter((b) => b.type !== "img").map((b) => b.text).join("\n\n");
}
