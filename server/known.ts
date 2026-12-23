import type { Kind } from "@shared/schema";
import { videoOf } from "@shared/video";
import type { Found } from "./page";

/**
 * Links to sites that say what a link holds (oEmbed). Their pages are apps, with nothing in them to read, so these are
 * asked instead. Each address below is fixed; only the saved link travels, as a parameter.
 */
const SITES: { hosts: RegExp; path?: RegExp; ask: string; kind: Kind; name: string }[] = [
  { hosts: /^(www\.|m\.|music\.)?youtube\.com$|^youtu\.be$/, ask: "https://www.youtube.com/oembed?format=json&url=", kind: "video", name: "YouTube" },
  { hosts: /^(www\.|player\.)?vimeo\.com$/, path: /\d{5,}/, ask: "https://vimeo.com/api/oembed.json?url=", kind: "video", name: "Vimeo" },
  { hosts: /^(www\.|vm\.|vt\.)?tiktok\.com$/, ask: "https://www.tiktok.com/oembed?url=", kind: "video", name: "TikTok" },
  { hosts: /^(www\.|mobile\.)?(x|twitter)\.com$/, path: /\/status\/\d+/, ask: "https://publish.twitter.com/oembed?omit_script=1&url=", kind: "post", name: "X" },
  { hosts: /^bsky\.app$/, path: /\/post\//, ask: "https://embed.bsky.app/oembed?url=", kind: "post", name: "Bluesky" },
  { hosts: /^(www\.|old\.)?reddit\.com$/, path: /\/comments\//, ask: "https://www.reddit.com/oembed?url=", kind: "post", name: "Reddit" },
];

/** How Orchard introduces itself to the sites it reads. */
export const AGENT = "Mozilla/5.0 (compatible; OrchardBot/1.0; +https://orchard-reader.pages.dev)";

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", mdash: "—", ndash: "–", hellip: "…" };
export function unescapeHtml(text: string): string {
  return text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (all, dec, hex, name) => {
    const code = dec ? Number(dec) : hex ? parseInt(hex, 16) : 0;
    if (code) return code <= 0x10ffff ? String.fromCodePoint(code) : all;
    return NAMED[String(name).toLowerCase()] ?? all;
  });
}

/** One of the page's own meta tags. */
export function metaOf(html: string, name: string): string | undefined {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if (/\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase() !== name) continue;
    const content = /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    const text = unescapeHtml(content?.[1] ?? content?.[2] ?? "").trim();
    if (text) return text;
  }
  return undefined;
}

/** The words of a post, out of the quotation its site hands over. */
function wordsOf(html: string): { text: string; lang?: string } {
  const p = /<p\b([^>]*)>([\s\S]*?)<\/p>/i.exec(html);
  if (!p) return { text: "" };
  const text = unescapeHtml(p[2].replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""))
    .replace(/\s*\bpic\.(twitter|x)\.com\/\w+\s*$/i, "")
    .trim();
  return { text, lang: /\blang="([a-z-]+)"/i.exec(p[1])?.[1] };
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** What one of those sites says about a link, or null: not one of them, or it didn't answer. */
export async function readKnown(url: string): Promise<Found | null> {
  const { hostname, pathname } = new URL(url);
  const site = SITES.find((s) => s.hosts.test(hostname) && (!s.path || s.path.test(pathname)));
  if (!site || (site.kind === "video" && pathname === "/")) return null;
  const domain = hostname.replace(/^(www|m|mobile|old|music)\./, "");
  const about = { kind: site.kind, domain, favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=64`, siteName: site.name, whole: true } as const;
  let said: Record<string, unknown> = {};
  try {
    const answer = await fetch(site.ask + encodeURIComponent(url), { headers: { "User-Agent": AGENT }, signal: AbortSignal.timeout(8_000) });
    if (answer.ok) said = (await answer.json()) as Record<string, unknown>;
    else console.log(`${site.name} answered ${answer.status}`);
  } catch (error) {
    console.log(`${site.name} didn't answer:`, error instanceof Error ? error.message : error);
  }
  const by = text(said.author_name).replace(/\s*\(@[^)]*\)$/, "") || undefined;

  if (site.kind === "video") {
    // A playlist or a channel is an ordinary page.
    if (!said.title && !videoOf(url)) return null;
    const says = text(said.description);
    return {
      ...about,
      title: text(said.title).slice(0, 200) || `A video on ${site.name}`,
      byline: by,
      imageUrl: text(said.thumbnail_url) || undefined,
      content: says,
      blocks: says ? says.split(/\n\s*\n/).map((t) => ({ type: "p" as const, text: t.replace(/\s+/g, " ").trim() })).filter((b) => b.text) : [],
    };
  }

  const words = site.name === "Reddit" ? { text: text(said.title) } : wordsOf(text(said.html));
  return {
    ...about,
    ...("lang" in words ? { lang: words.lang } : {}),
    title: by ? `${by} on ${site.name}` : `A post on ${site.name}`,
    byline: by,
    content: words.text,
    blocks: words.text ? words.text.split(/\n\s*\n/).map((t) => ({ type: "p" as const, text: t.trim() })) : [],
  };
}
