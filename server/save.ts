import { insertSavedItemSchema, type SavedItem } from "@shared/schema";
import { FALLBACK, MODEL, ai, logUsage, textOf } from "./ai";
import { blocksFromText } from "./extract";
import type { ExtractedFile } from "./files";
import { atLimit, isGuest, spendAi, spendSave, take } from "./limits";
import { readPage, type Found } from "./page";
import { keepPicture, MAX_PICTURE_BYTES, pictureType, readPicture, type Reading } from "./pictures";
import { storage } from "./storage";

/**
 * A day's limit was reached. The routes say it once for a whole upload or batch, not under every name.
 * `all` means nothing more can be kept today, so the rest is not tried. `action` is what the reader can do about
 * it, which the window offers beside the words.
 */
export class Enough extends Error {
  constructor(message: string, readonly all: boolean, readonly action?: "signup") {
    super(message);
  }
}

// Demo visitors share one allowance, so one of them may have kept nothing. An account has its own, at once.
const DEMO_FULL = "The demo is full for today. With an account you can keep saving.";
const enoughSaved = (userId: string) =>
  isGuest(userId) ? new Enough(DEMO_FULL, true, "signup") : new Enough("That’s enough saved for today. Try again tomorrow.", true);
// Only pictures are refused: other things may still be kept, so this does not say the demo is full.
const enoughPictures = (guest: boolean) =>
  guest
    ? new Enough("The demo can’t take more pictures today. With an account you can keep saving them.", false, "signup")
    : new Enough("That’s enough pictures for today. Try again tomorrow.", false);

/** When Claude could not be asked. Nothing is said in its place. */
const NOTHING_WRITTEN = { summary: "", tags: [], concepts: [] };

async function analyzeContentWithAI(userId: string, content: string, title: string): Promise<{
  summary: string;
  tags: string[];
  concepts: string[];
}> {
  // Only the link was kept: there is nothing to say anything about.
  if (!content.trim()) return NOTHING_WRITTEN;
  if (!spendAi("analyze", userId)) {
    return NOTHING_WRITTEN;
  }
  try {
    const message = await ai().beta.messages.create({
      model: MODEL,
      max_tokens: 4096,
      output_config: { effort: "low" },
      ...FALLBACK,
      messages: [
        {
          role: "user",
          content: `Analyze: "${title}"
${content.slice(0, 1500)}

JSON only: {"summary":"2 sentences max","tags":["3-5 topic tags"],"concepts":["3-5 key entities/ideas"]}`,
        },
      ],
    });

    logUsage(message);
    const responseText = textOf(message);
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return NOTHING_WRITTEN;
  } catch (error) {
    console.error("AI analysis failed:", error);
    return NOTHING_WRITTEN;
  }
}

async function findConnectionsWithAI(userId: string, newItem: { title: string; summary: string; tags: string[]; concepts: string[] }, existingItems: { id: string; title: string; summary: string; tags: string[]; concepts: string[] }[]): Promise<{ connections: string[]; reasons: Record<string, string> }> {
  if (existingItems.length === 0) return { connections: [], reasons: {} };
  if (!spendAi("connect", userId)) return { connections: [], reasons: {} };

  try {
    // Of the whole library, the forty with the most in common with it. Where nothing is in common, the latest.
    const about = new Set([...newItem.tags, ...newItem.concepts].map((word) => word.toLowerCase()));
    const common = (item: { tags: string[]; concepts: string[] }) => new Set([...item.tags, ...item.concepts].map((word) => word.toLowerCase()).filter((word) => about.has(word))).size;
    const itemList = existingItems.map((item) => ({ item, common: common(item) })).sort((a, b) => b.common - a.common).slice(0, 40).map(({ item }) => 
      `${item.id}|${item.title}|${item.tags.slice(0, 3).join(",")}`
    ).join("\n");

    const message = await ai().beta.messages.create({
      model: MODEL,
      max_tokens: 4096,
      output_config: { effort: "low" },
      ...FALLBACK,
      messages: [
        {
          role: "user",
          content: `New: "${newItem.title}" [${newItem.tags.join(",")}]
Items:\n${itemList}

JSON: {"connections":{"id":"one plain sentence of at most 18 words on what ties the two together"}} max 3, only real ties`,
        },
      ],
    });

    logUsage(message);
    const responseText = textOf(message);
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.connections && typeof parsed.connections === "object") {
        return {
          connections: Object.keys(parsed.connections),
          reasons: parsed.connections,
        };
      }
    }
    return { connections: [], reasons: {} };
  } catch (error) {
    console.error("Connection finding failed:", error);
    return { connections: [], reasons: {} };
  }
}
/** Saves whatever is at a link. `title` is what the reader's own bookmark called it. */
export async function saveLink(userId: string, link: unknown, title?: string): Promise<SavedItem> {
  const parsed = insertSavedItemSchema.safeParse({ url: link });
  if (!parsed.success || parsed.data.url.startsWith("file:")) throw new Error("That isn’t a link Orchard can open.");
  const { url } = parsed.data;
  // Counted before the page is fetched, so the limit also bounds how much Orchard fetches for one reader.
  if (!spendSave(userId)) throw enoughSaved(userId);
  const { picture, ...found } = await readPage(url);
  if (picture) return savePicture(userId, picture, found.title, url, found);
  const about = await aboutLink(userId, found, title);
  return storage.createItem(userId, { url }, { ...found, title: title || found.title, ...about, expiresAt: null });
}

/** A post says itself, and a video's title is no ground for a summary: of those Claude only says what they are about, so they are sorted too. */
async function aboutLink(userId: string, found: Found, title?: string): Promise<{ summary: string; tags: string[]; concepts: string[] }> {
  if (found.kind === "video" || found.kind === "post") {
    const { tags, concepts } = await analyzeContentWithAI(userId, found.content || (found.kind === "video" ? found.title : ""), found.title);
    return { summary: found.content.slice(0, 400), tags, concepts };
  }
  return analyzeContentWithAI(userId, found.content, title || found.title);
}

/** Saves the text of an uploaded file. */
export async function saveText(userId: string, name: string, file: ExtractedFile): Promise<SavedItem> {
  if (!spendSave(userId)) throw enoughSaved(userId);
  const about = await analyzeContentWithAI(userId, file.content, file.title);
  return storage.createItem(userId, { url: fileUrl(name) }, { ...file, ...about, domain: "local", expiresAt: null });
}

const fileUrl = (name: string) => `file:///${encodeURIComponent(name)}`;

/** Saves a picture, uploaded or linked to, with its words copied out by Claude. Without Claude, the picture is still kept. */
export async function savePicture(userId: string, bytes: Buffer, name: string, url = fileUrl(name), found?: Found): Promise<SavedItem> {
  const type = pictureType(bytes);
  if (!type) throw new Error("Orchard can’t open this picture. Try PNG, JPEG, GIF or WebP.");
  if (bytes.length > MAX_PICTURE_BYTES) throw new Error("This picture is too big. Orchard takes up to 1.9 MB.");
  // Demo visitors share one allowance.
  const guest = isGuest(userId);
  const kind = guest ? "guest_picture" : "picture";
  const whose = guest ? "all" : userId;
  if (atLimit(kind, whose)) throw enoughPictures(guest);
  // A picture found at a link was counted when the link was (`found` comes only from there).
  if (!found && !spendSave(userId)) throw enoughSaved(userId);
  let read: Reading = { title: "", text: "", summary: "", tags: [], concepts: [] };
  if (spendAi("analyze", userId)) {
    try {
      read = await readPicture(bytes, type);
    } catch (error) {
      console.error("Reading a picture failed:", error instanceof Error ? error.message : error);
    }
  }
  if (!take(kind, whose)) throw enoughPictures(guest);
  const item = await storage.createItem(
    userId,
    { url },
    {
      kind: "image",
      title: read.title || name.replace(/\.\w+$/, ""),
      content: read.text,
      blocks: read.text ? blocksFromText(read.text) : [],
      summary: read.summary,
      tags: read.tags,
      concepts: read.concepts,
      domain: found?.domain ?? "local",
      favicon: found?.favicon,
      whole: true,
      expiresAt: null,
    },
  );
  try {
    keepPicture(item.id, userId, type, bytes);
  } catch (error) {
    await storage.deleteItem(item.id, userId);
    throw error;
  }
  return (await storage.updateItem(item.id, userId, { imageUrl: `/api/pictures/${item.id}` }))!;
}

/** Looks for ties between a new save and the ones before it, and writes them on both sides. */
export async function connect(userId: string, item: SavedItem): Promise<SavedItem> {
  const others = (await storage.getItemsByUser(userId)).filter((other) => other.id !== item.id);
  const found = await findConnectionsWithAI(userId, item, others);
  const ids = found.connections.filter((id) => others.some((other) => other.id === id));
  if (ids.length === 0) return item;
  for (const id of ids) {
    const other = await storage.getItem(id, userId);
    if (other && !other.connections.includes(item.id)) await storage.updateItem(id, userId, { connections: [...other.connections, item.id] });
  }
  return (await storage.updateItem(item.id, userId, { connections: ids, connectionReasons: found.reasons })) ?? item;
}
