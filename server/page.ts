import type { Block, Kind } from "@shared/schema";
import { blocksFromText, blocksToText, extractArticle, findMetaImage } from "./extract";
import { extractContentFromFile } from "./files";
import { AGENT, metaOf, readKnown } from "./known";
import { BlockedUrlError, safeFetch } from "./safeFetch";

/** What a link turned out to be. */
export interface Found {
  /** Left out for an article. */
  kind?: Kind;
  title: string;
  content: string;
  domain: string;
  favicon?: string;
  imageUrl?: string;
  blocks?: Block[];
  byline?: string;
  siteName?: string;
  lang?: string;
  excerpt?: string;
  whole?: boolean;
  /** The bytes, when the link is a picture. */
  picture?: Buffer;
}

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const PICTURE = /^image\/(png|jpeg|gif|webp)$/;
/** Sites whose pages are posts, not articles. */
const POSTS = /(^|\.)(instagram|facebook|threads|linkedin)\.(com|net)$/;
const siteOf = (domain: string) => ({ instagram: "Instagram", facebook: "Facebook", threads: "Threads", linkedin: "LinkedIn" })[POSTS.exec(domain)?.[2] ?? ""] ?? domain;

/** A page is read up to this many bytes; the rest is dropped and what was read is parsed. */
const MAX_PAGE_BYTES = 3 * 1024 * 1024;

/** Read a response body, stopping once `limit` bytes are in. */
async function readCapped(response: Pick<globalThis.Response, "body">, limit: number): Promise<Buffer> {
  if (!response.body) return Buffer.alloc(0);
  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let total = 0;
  while (total < limit) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = Buffer.from(value.buffer, value.byteOffset, Math.min(value.byteLength, limit - total));
    chunks.push(chunk);
    total += chunk.length;
  }
  if (total >= limit) await reader.cancel().catch(() => undefined);
  return Buffer.concat(chunks);
}

/** The page at an address as something to keep: its article, or whatever else it turns out to be. */
export async function readPage(url: string): Promise<Found> {
  try {
    const known = await readKnown(url);
    if (known) return known;

    const urlObj = new URL(url);
    const domain = urlObj.hostname.replace("www.", "");
    const favicon = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    
    console.log(`[URL] Fetching content from: ${url}`);
    
    // Fetch the actual webpage content. The timer runs until the body is read, not only until the headers come.
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
    
    try {
      // Only public http(s) addresses: never this server, the private network or cloud metadata.
      const response = await safeFetch(url, {
        headers: {
          "User-Agent": AGENT,
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.5",
        },
        signal: controller.signal,
      });
      
      if (!response.ok) {
        clearTimeout(timeoutId);
        console.log(`[URL] HTTP error ${response.status} for ${url}`);
        return {
          title: domain,
          content: `Failed to fetch content from ${url} (HTTP ${response.status})`,
          domain,
          favicon,
          blocks: [],
        };
      }
      
      const type = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
      const name = decodeURIComponent(urlObj.pathname.split("/").pop() ?? "") || domain;
      if (type.startsWith("video/")) {
        clearTimeout(timeoutId);
        await response.body?.cancel().catch(() => undefined);
        return { kind: "video", title: name, content: "", domain, favicon, blocks: [] };
      }
      if (type === "application/pdf" || PICTURE.test(type)) {
        const bytes = await readCapped(response, MAX_FILE_BYTES + 1);
        clearTimeout(timeoutId);
        if (bytes.length > MAX_FILE_BYTES) throw new Error("This file is over 10 MB.");
        if (type !== "application/pdf") return { kind: "image", title: name, content: "", domain, favicon, blocks: [], picture: bytes };
        const file = await extractContentFromFile(bytes, name, type);
        return { title: file.title, content: file.content, domain, favicon };
      }

      const html = (await readCapped(response, MAX_PAGE_BYTES)).toString("utf-8");
      // Links and the lead image resolve against the page that answered, after any redirects.
      const pageUrl = response.url || url;
      clearTimeout(timeoutId);
      console.log(`[URL] Received ${html.length} characters from ${url}`);
      
      if (POSTS.test(domain) || /<meta[^>]+og:type["'][^>]+content=["']video/i.test(html)) {
        const named = metaOf(html, "og:title");
        // Instagram writes it as: Somebody on Instagram: "what they said".
        const quoted = /^(.{1,80}? on \w+): ["“]([\s\S]*?)["”]?$/.exec(named ?? "");
        const title = quoted?.[1] ?? named;
        const says = quoted?.[2] ?? metaOf(html, "og:description") ?? "";
        // A sign-in wall describes itself, not the post: then only the link is kept.
        if (title && !/^(log ?in|sign ?up|instagram|facebook|threads|linkedin)\b/i.test(title)) {
          return {
            kind: POSTS.test(domain) ? "post" : "video",
            title: title.slice(0, 200),
            content: says,
            blocks: says ? blocksFromText(says) : [],
            domain,
            favicon,
            siteName: metaOf(html, "og:site_name"),
            imageUrl: findMetaImage(html, pageUrl),
            whole: true,
          };
        }
        if (POSTS.test(domain)) return { kind: "post", title: `A post on ${siteOf(domain)}`, content: "", domain, favicon, siteName: siteOf(domain), blocks: [] };
      }

      const article = extractArticle(html, pageUrl);
      if (article) {
        const content = blocksToText(article.blocks);
        console.log(`[URL] Extracted ${article.blocks.length} blocks (${content.length} chars), title: "${article.title.slice(0, 50)}..."`);
        return {
          title: (article.title || domain).slice(0, 200),
          content: content.slice(0, 50000),
          domain,
          favicon,
          imageUrl: article.imageUrl,
          blocks: article.blocks,
          byline: article.byline,
          siteName: article.siteName,
          lang: article.lang,
          excerpt: article.excerpt,
        };
      }

      // No article found: keep the page's text so the save still has something to read.
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const title = titleMatch ? titleMatch[1].trim().slice(0, 200) : domain;
      const textContent = html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
        .replace(/<nav\b[^<]*(?:(?!<\/nav>)<[^<]*)*<\/nav>/gi, "")
        .replace(/<footer\b[^<]*(?:(?!<\/footer>)<[^<]*)*<\/footer>/gi, "")
        .replace(/<header\b[^<]*(?:(?!<\/header>)<[^<]*)*<\/header>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      console.log(`[URL] No article found; kept ${textContent.length} chars of page text for search`);
      return {
        title,
        content: textContent.slice(0, 50000),
        domain,
        favicon,
        imageUrl: findMetaImage(html, pageUrl),
        blocks: [],
      };
    } catch (fetchError) {
      clearTimeout(timeoutId);
      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        console.log(`[URL] Timeout fetching ${url}`);
        return {
          title: domain,
          content: `Request timed out while fetching ${url}`,
          domain,
          favicon,
          blocks: [],
        };
      }
      throw fetchError;
    }
  } catch (error) {
    if (error instanceof BlockedUrlError) throw error;
    console.error(`[URL] Error extracting content from ${url}:`, error);
    throw new Error(`Failed to extract content from URL: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
