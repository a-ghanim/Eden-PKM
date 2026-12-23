import type { SavedItem, Collection, Concept, InsertSavedItem, InsertCollection, UpdateSavedItem, Block, Kind } from "@shared/schema";
import { assistCache, assistFeedback, pictures, savedItems } from "@shared/schema";
import { randomUUID } from "crypto";
import { and, desc, eq, notInArray } from "drizzle-orm";
import { db } from "./db";
import { blocksFromText } from "./extract";
import { stripUnstorable } from "./clean";

export interface EnrichedData {
  title: string;
  content: string;
  summary: string;
  tags: string[];
  concepts: string[];
  domain: string;
  favicon?: string;
  imageUrl?: string;
  expiresAt: number | null;
  blocks?: Block[];
  byline?: string;
  siteName?: string;
  lang?: string;
  excerpt?: string;
  kind?: Kind;
  whole?: boolean;
}

/** Builds a new item; shared by every storage. */
function newSavedItem(userId: string, insertData: InsertSavedItem, enrichedData: EnrichedData): SavedItem {
  const now = Date.now();
  const { blocks, ...rest } = enrichedData;
  return stripUnstorable({
    id: randomUUID(),
    userId,
    url: insertData.url,
    ...rest,
    // No blocks given (uploads, pasted text): split the text. An empty list means extraction failed.
    blocks: blocks ?? blocksFromText(enrichedData.content),
    savedAt: now,
    lastAccessed: now,
    readingProgress: 0,
    notes: "",
    highlights: [],
    connections: [],
    isRead: false,
  });
}

/** An update may never move an item to another user or change its id. */
function safeUpdates(updates: UpdateSavedItem): UpdateSavedItem {
  const { userId: _u, ...rest } = updates as UpdateSavedItem & { id?: string };
  delete (rest as { id?: string }).id;
  return stripUnstorable(rest);
}

export interface IStorage {
  getItemsByUser(userId: string): Promise<SavedItem[]>;
  getItem(id: string, userId: string): Promise<SavedItem | undefined>;
  createItem(userId: string, insertData: InsertSavedItem, enrichedData: EnrichedData): Promise<SavedItem>;
  updateItem(id: string, userId: string, updates: UpdateSavedItem): Promise<SavedItem | undefined>;
  deleteItem(id: string, userId: string): Promise<boolean>;
  deleteAllItems(userId: string): Promise<void>;
  searchItems(userId: string, query: string): Promise<SavedItem[]>;
  
  getAllCollections(): Promise<Collection[]>;
  getCollection(id: string): Promise<Collection | undefined>;
  createCollection(collection: InsertCollection): Promise<Collection>;
  
  getAllConcepts(): Promise<Concept[]>;
}

export class MemStorage implements IStorage {
  private items: Map<string, SavedItem>;
  private collections: Map<string, Collection>;
  private concepts: Map<string, Concept>;

  constructor() {
    this.items = new Map();
    this.collections = new Map();
    this.concepts = new Map();
  }

  async getItemsByUser(userId: string): Promise<SavedItem[]> {
    return Array.from(this.items.values())
      .filter(item => item.userId === userId)
      .sort((a, b) => b.savedAt - a.savedAt);
  }

  async getItem(id: string, userId: string): Promise<SavedItem | undefined> {
    const item = this.items.get(id);
    if (item && item.userId === userId) {
      return item;
    }
    return undefined;
  }

  async createItem(userId: string, insertData: InsertSavedItem, enrichedData: EnrichedData): Promise<SavedItem> {
    const newItem = newSavedItem(userId, insertData, enrichedData);
    this.items.set(newItem.id, newItem);
    return newItem;
  }

  async updateItem(id: string, userId: string, updates: UpdateSavedItem): Promise<SavedItem | undefined> {
    const item = this.items.get(id);
    if (!item || item.userId !== userId) return undefined;
    
    const updatedItem: SavedItem = { ...item, ...safeUpdates(updates), lastAccessed: Date.now() };
    this.items.set(id, updatedItem);
    return updatedItem;
  }

  async deleteItem(id: string, userId: string): Promise<boolean> {
    const item = this.items.get(id);
    if (!item || item.userId !== userId) return false;
    return this.items.delete(id);
  }

  async deleteAllItems(userId: string): Promise<void> {
    this.items.forEach((item, id) => {
      if (item.userId === userId) this.items.delete(id);
    });
  }

  async searchItems(userId: string, query: string): Promise<SavedItem[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.items.values())
      .filter(item => item.userId === userId)
      .filter(
        (item) =>
          item.title.toLowerCase().includes(lowerQuery) ||
          item.summary.toLowerCase().includes(lowerQuery) ||
          item.content.toLowerCase().includes(lowerQuery) ||
          item.tags.some((tag) => tag.toLowerCase().includes(lowerQuery)) ||
          item.concepts.some((concept) => concept.toLowerCase().includes(lowerQuery))
      );
  }

  async getAllCollections(): Promise<Collection[]> {
    return Array.from(this.collections.values());
  }

  async getCollection(id: string): Promise<Collection | undefined> {
    return this.collections.get(id);
  }

  async createCollection(collection: InsertCollection): Promise<Collection> {
    const id = randomUUID();
    const newCollection: Collection = {
      ...collection,
      id,
      createdAt: Date.now(),
    };
    this.collections.set(id, newCollection);
    return newCollection;
  }

  async getAllConcepts(): Promise<Concept[]> {
    return Array.from(this.concepts.values());
  }
}

/** What Orchard once wrote where Claude's summary belongs. Saves from then still hold it, and it is left out. */
const FILLER = new Set(["Saved. Summaries are paused for now.", "Content saved for later reading.", "Content captured successfully. AI analysis unavailable."]);

/**
 * Saved items live in the Durable Object's SQLite; collections and concepts stay in memory as before.
 * The object runs one request's synchronous code at a time, so a read followed by a write with no
 * await between them cannot interleave with another request.
 */
export class DbStorage extends MemStorage {
  private rowToItem(row: { data: unknown }): SavedItem {
    const item = row.data as SavedItem;
    if (!FILLER.has(item.summary)) return item;
    return { ...item, summary: "", tags: item.tags.filter((tag) => tag !== "Uncategorized") };
  }

  async getItemsByUser(userId: string): Promise<SavedItem[]> {
    const rows = db.select().from(savedItems).where(eq(savedItems.userId, userId)).orderBy(desc(savedItems.savedAt)).all();
    return rows.map((r) => this.rowToItem(r));
  }

  async getItem(id: string, userId: string): Promise<SavedItem | undefined> {
    const row = db.select().from(savedItems).where(and(eq(savedItems.id, id), eq(savedItems.userId, userId))).get();
    return row ? this.rowToItem(row) : undefined;
  }

  async createItem(userId: string, insertData: InsertSavedItem, enrichedData: EnrichedData): Promise<SavedItem> {
    const item = newSavedItem(userId, insertData, enrichedData);
    db.insert(savedItems).values({ id: item.id, userId, savedAt: item.savedAt, data: item }).run();
    return item;
  }

  /**
   * The patch is merged into the stored item in one synchronous step, so two requests that change
   * different fields cannot overwrite each other. The merge is shallow: a field the patch names
   * (a whole `highlights` array, say) replaces that field.
   */
  async updateItem(id: string, userId: string, updates: UpdateSavedItem): Promise<SavedItem | undefined> {
    const where = and(eq(savedItems.id, id), eq(savedItems.userId, userId));
    const row = db.select().from(savedItems).where(where).get();
    if (!row) return undefined;
    const item: SavedItem = { ...this.rowToItem(row), ...safeUpdates(updates), lastAccessed: Date.now() };
    db.update(savedItems).set({ data: item, savedAt: item.savedAt }).where(where).run();
    return item;
  }

  async deleteItem(id: string, userId: string): Promise<boolean> {
    return db.transaction((tx) => {
      const deleted = tx
        .delete(savedItems)
        .where(and(eq(savedItems.id, id), eq(savedItems.userId, userId)))
        .returning({ id: savedItems.id })
        .all();
      if (deleted.length === 0) return false;
      // What Claude wrote about it, and what the reader said of that, go with it.
      tx.delete(pictures).where(eq(pictures.itemId, id)).run();
      tx.delete(assistCache).where(eq(assistCache.itemId, id)).run();
      tx.delete(assistFeedback).where(eq(assistFeedback.itemId, id)).run();
      return true;
    });
  }

  async deleteAllItems(userId: string): Promise<void> {
    db.transaction((tx) => {
      tx.delete(savedItems).where(eq(savedItems.userId, userId)).run();
      tx.delete(pictures).where(eq(pictures.userId, userId)).run();
      tx.delete(assistCache).where(eq(assistCache.userId, userId)).run();
      tx.delete(assistFeedback).where(eq(assistFeedback.userId, userId)).run();
    });
  }

  async searchItems(userId: string, query: string): Promise<SavedItem[]> {
    const q = query.toLowerCase();
    return (await this.getItemsByUser(userId)).filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        item.concepts.some((concept) => concept.toLowerCase().includes(q))
    );
  }
}

export const storage = new DbStorage();

/** An answer that arrived just after its save was deleted, or was left by one deleted before answers went with it. The daily alarm clears them. */
export function deleteOrphanedAnswers() {
  const kept = db.select({ id: savedItems.id }).from(savedItems);
  db.delete(pictures).where(notInArray(pictures.itemId, kept)).run();
  db.delete(assistCache).where(notInArray(assistCache.itemId, kept)).run();
  db.delete(assistFeedback).where(notInArray(assistFeedback.itemId, kept)).run();
}
