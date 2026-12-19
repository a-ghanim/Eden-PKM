/**
 * Fills the local test account with real articles for working on the reader.
 *   npx tsx --env-file=.env --env-file=.env.local script/seed-reader.ts
 * Replaces that account's saved items each run. Needs no AI key.
 */
import { storage } from "../server/storage";
import { authStorage } from "../server/auth";
import { extractArticle } from "../server/extract";
import type { Block, Highlight } from "@shared/schema";
import { randomUUID } from "crypto";

// The same agent string Eden's own capture sends.
const UA = "Mozilla/5.0 (compatible; EdenBot/1.0; +https://eden.app)";

interface Seed {
  url: string;
  tags: string[];
  /** Passages to keep, found by their text; an optional note on each. */
  keep?: { text: string; note?: string }[];
  /** Block the reader left off at. */
  lastBlock?: number;
  minutesAgo: number;
}

const SEEDS: Seed[] = [
  {
    url: "https://aeon.co/essays/weve-always-been-distracted-or-at-least-worried-that-we-are",
    tags: ["attention", "memory", "medieval"],
    keep: [
      { text: "this double feeling of anxiety and nostalgia is as old as literacy itself" },
      {
        text: "For this invention will produce forgetfulness in the minds of those who learn to use it",
        note: "Thamus to Theuth. The same complaint people make about search, and about Orchard.",
      },
      { text: "they must use the ‘measuring line of the mind’ to compose a mental model" },
    ],
    lastBlock: 9,
    minutesAgo: 40,
  },
  {
    url: "https://www.noonpost.com/21253/",
    tags: ["الذاكرة", "القراءة"],
    keep: [{ text: "الدماغ البشري ليس مصممًا للتعامل مع هذا الكم الهائل من البيانات" }],
    lastBlock: 5,
    minutesAgo: 60 * 5,
  },
  { url: "https://paulgraham.com/greatwork.html", tags: ["work", "curiosity", "attention"], minutesAgo: 60 * 26 },
  {
    url: "https://www.aljazeera.net/blogs/2016/8/28/%D8%AA%D9%83%D9%86%D9%88%D9%84%D9%88%D8%AC%D9%8A%D8%A7-%D8%A7%D9%84%D9%82%D8%B1%D8%A7%D8%A1%D8%A9",
    tags: ["القراءة"],
    minutesAgo: 60 * 50,
  },
  // A page with no article in it: the reader's "couldn't get the text" state.
  { url: "https://x.com/paulg/status/1", tags: [], minutesAgo: 60 * 72 },
];

function keep(blocks: Block[], wanted: { text: string; note?: string }, at: number): Highlight {
  const block = blocks.findIndex((b) => b.text.includes(wanted.text));
  if (block < 0) throw new Error(`Passage not found: ${wanted.text}`);
  const start = blocks[block].text.indexOf(wanted.text);
  return { id: randomUUID(), block, start, end: start + wanted.text.length, text: wanted.text, note: wanted.note, createdAt: at };
}

/** This script deletes every save of the test account first, so it only ever runs against a database on this machine. */
function assertLocalDatabase() {
  const raw = process.env.DATABASE_URL;
  let host = "";
  try {
    host = new URL(raw ?? "").hostname.replace(/^\[|\]$/g, "");
  } catch {
    // Not a URL: treated as not local.
  }
  if (host !== "localhost" && host !== "127.0.0.1") {
    throw new Error(`Refusing to seed: DATABASE_URL must point at localhost or 127.0.0.1 (it points at "${host || "nothing"}").`);
  }
}

async function main() {
  assertLocalDatabase();
  const email = process.env.EDEN_TEST_EMAIL;
  if (!email) throw new Error("EDEN_TEST_EMAIL is not set (see .env.local)");
  const user = await authStorage.getUserByEmail(email);
  if (!user) throw new Error(`No account for ${email}: sign up on localhost first`);

  for (const old of await storage.getItemsByUser(user.id)) await storage.deleteItem(old.id, user.id);

  // Saved ids by url, so a second pass can store a connection between two saves.
  const idByUrl = new Map<string, string>();

  for (const seed of SEEDS) {
    const domain = new URL(seed.url).hostname.replace("www.", "");
    const res = await fetch(seed.url, { headers: { "User-Agent": UA } });
    const html = await res.text();
    const article = res.ok ? extractArticle(html, seed.url) : null;
    const pageTitle = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim();
    const blocks = article?.blocks ?? [];
    const content = blocks.filter((b) => b.type !== "img").map((b) => b.text).join("\n\n");

    const item = await storage.createItem(user.id, { url: seed.url }, {
      title: article?.title || pageTitle || domain,
      content,
      summary: article?.excerpt || "",
      tags: seed.tags,
      concepts: [],
      domain,
      favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
      imageUrl: article?.imageUrl,
      expiresAt: null,
      blocks,
      byline: article?.byline,
      siteName: article?.siteName,
      lang: article?.lang,
      excerpt: article?.excerpt,
    });

    const savedAt = Date.now() - seed.minutesAgo * 60_000;
    const highlights = (seed.keep ?? []).map((k, i) => keep(blocks, k, savedAt + (i + 1) * 4 * 60_000));
    await storage.updateItem(item.id, user.id, {
      savedAt,
      highlights,
      lastBlock: seed.lastBlock,
      readingProgress: seed.lastBlock && blocks.length ? Math.round((seed.lastBlock / blocks.length) * 100) : 0,
    });
    idByUrl.set(seed.url, item.id);
    console.log(`${blocks.length ? "ok  " : "FAIL"} ${blocks.length} blocks, ${highlights.length} kept  ${article?.title ?? pageTitle ?? domain}`);
  }
  // One stored connection with its reason, so the reader's Connected tab shows both kinds of link:
  // a stored one (Aeon to Paul Graham) and a shared tag (#attention).
  const aeon = idByUrl.get(SEEDS[0].url);
  const graham = idByUrl.get("https://paulgraham.com/greatwork.html");
  if (aeon && graham) {
    await storage.updateItem(aeon, user.id, {
      connections: [graham],
      connectionReasons: { [graham]: "Both ask what it takes to hold your attention long enough to do good work." },
    });
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
