import { randomUUID } from "crypto";
import type { Assists, PlainWords } from "@shared/assist";
import { SAMPLE_ASSISTS, SAMPLE_BLOCKS, SAMPLE_PLAIN } from "@shared/sample";
import { assistCache, savedItems, type SavedItem } from "@shared/schema";
import { db } from "./db";

/**
 * The piece every new account starts with, so the reader has something to open. Claude's notes on it were written
 * ahead and go in where Claude's own answers are kept, so opening it makes no call. It is an ordinary save:
 * the reader can keep lines in it, ask about it or delete it.
 */
export function addSample(userId: string, about: Partial<SavedItem> = {}): string {
  const now = Date.now();
  const item: SavedItem = {
    id: randomUUID(),
    userId,
    url: "https://www.gutenberg.org/ebooks/1636",
    title: "Phaedrus",
    byline: "Plato, translated by Benjamin Jowett",
    siteName: "Project Gutenberg",
    domain: "gutenberg.org",
    content: SAMPLE_BLOCKS.map((b) => b.text).join("\n\n"),
    blocks: SAMPLE_BLOCKS,
    lang: "en",
    summary: "A sample to try the reader on, from Plato’s Phaedrus. A god offers writing as a cure for forgetting, and a king says it will do the opposite.",
    tags: ["Sample"],
    concepts: ["Writing", "Memory"],
    expiresAt: null,
    savedAt: now,
    lastAccessed: now,
    readingProgress: 0,
    notes: "",
    highlights: [],
    connections: [],
    isRead: false,
    whole: true,
    ...about,
  };
  const made: [string, Assists | PlainWords][] = [
    [`assists:${item.id}`, SAMPLE_ASSISTS],
    ...Object.entries(SAMPLE_PLAIN).map(([block, parts]): [string, PlainWords] => [`plain:${item.id}:${block}`, { parts }]),
  ];
  db.transaction((tx) => {
    tx.insert(savedItems).values({ id: item.id, userId, savedAt: item.savedAt, data: item }).run();
    for (const [key, data] of made) tx.insert(assistCache).values({ key, itemId: item.id, userId, data, createdAt: now }).run();
  });
  return item.id;
}
