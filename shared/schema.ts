import { z } from "zod";

/** One reading unit of an article: the reader renders, highlights and reads aloud block by block. */
export const blockSchema = z.object({
  type: z.enum(["h2", "h3", "p", "quote", "li", "pre", "img"]),
  text: z.string(),
  src: z.string().optional(),
});

export type Block = z.infer<typeof blockSchema>;

/** A kept passage: character offsets inside one block. */
export const highlightSchema = z.object({
  id: z.string(),
  block: z.number().int().min(0),
  start: z.number().int().min(0),
  end: z.number().int().min(0),
  text: z.string(),
  note: z.string().optional(),
  createdAt: z.number(),
});

export type Highlight = z.infer<typeof highlightSchema>;

/** What was saved, when it is not an article: a video or a post on its own site, or a picture kept here. */
export const kindSchema = z.enum(["article", "video", "post", "image"]);
export type Kind = z.infer<typeof kindSchema>;

export const savedItemSchema = z.object({
  id: z.string(),
  userId: z.string(),
  url: z.string().refine((val) => {
    try {
      const url = new URL(val);
      return ["http:", "https:", "file:"].includes(url.protocol);
    } catch {
      return false;
    }
  }, { message: "Invalid URL" }),
  /** Missing on saves from before there were kinds: an article. */
  kind: kindSchema.optional(),
  title: z.string(),
  content: z.string(),
  summary: z.string(),
  tags: z.array(z.string()),
  concepts: z.array(z.string()),
  savedAt: z.number(),
  lastAccessed: z.number(),
  readingProgress: z.number().min(0).max(100),
  notes: z.string(),
  highlights: z.array(highlightSchema),
  connections: z.array(z.string()),
  connectionReasons: z.record(z.string(), z.string()).optional(),
  expiresAt: z.number().nullable(),
  domain: z.string(),
  favicon: z.string().optional(),
  imageUrl: z.string().optional(),
  isRead: z.boolean(),
  blocks: z.array(blockSchema).optional(),
  byline: z.string().optional(),
  siteName: z.string().optional(),
  lang: z.string().optional(),
  /** The publisher's own one-line description of the page. */
  excerpt: z.string().optional(),
  /** The text is all there, however short it is. */
  whole: z.boolean().optional(),
  /** The block the reader was on when they left; the reader offers to return there. */
  lastBlock: z.number().int().min(0).optional(),
});

export type SavedItem = z.infer<typeof savedItemSchema>;

/**
 * What the library list carries: the item without its text (`content`, `blocks`), plus how long the text is.
 * The text comes from `/api/items/:id`, only for the one save that is being read.
 */
export type ItemSummary = Omit<SavedItem, "content" | "blocks"> & {
  blockCount: number;
  /** Words of body text (code and images not counted), for "n min read" without the text. */
  words: number;
};

export function toSummary(item: SavedItem): ItemSummary {
  const { content: _content, blocks, ...rest } = item;
  const list = blocks ?? [];
  let words = 0;
  for (const block of list) {
    if (block.type === "img" || block.type === "pre") continue;
    const text = block.text.trim();
    if (text) words += text.split(/\s+/).length;
  }
  return { ...rest, blockCount: list.length, words };
}

export const insertSavedItemSchema = z.object({
  url: z.string().refine((val) => {
    try {
      const url = new URL(val);
      return ["http:", "https:", "file:"].includes(url.protocol);
    } catch {
      return false;
    }
  }, { message: "Invalid URL. Must be http, https, or file protocol." }),
});

export type InsertSavedItem = z.infer<typeof insertSavedItemSchema>;

export const updateSavedItemSchema = savedItemSchema.partial().omit({ id: true });

export type UpdateSavedItem = z.infer<typeof updateSavedItemSchema>;

export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  timestamp: z.number(),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const chatRequestSchema = z.object({
  message: z.string().min(1),
  items: z.array(z.object({
    id: z.string(),
    title: z.string(),
    summary: z.string(),
    tags: z.array(z.string()),
    concepts: z.array(z.string()),
    url: z.string(),
  })).optional(),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

export * from "./models/auth";
export * from "./models/items";
export * from "./models/usage";
