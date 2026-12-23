import { customType, index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Saved items, one row each. The item itself is kept whole in `data`, as JSON. */
export const savedItems = sqliteTable(
  "saved_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    savedAt: integer("saved_at").notNull(),
    data: text("data", { mode: "json" }).notNull(),
  },
  (table) => [index("IDX_saved_items_user").on(table.userId, table.savedAt)]
);

/**
 * What Claude made for one saved item, kept so it is made once: the assists of the whole article
 * (key `assists:<item>`), one paragraph in plain words (`plain:<item>:<block>`) and a recap
 * (`recap:<item>:<lastBlock>`). `data` is the JSON the reader is sent.
 */
export const assistCache = sqliteTable(
  "assist_cache",
  {
    key: text("key").primaryKey(),
    itemId: text("item_id").notNull(),
    userId: text("user_id").notNull(),
    data: text("data", { mode: "json" }).notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("IDX_assist_cache_item").on(table.itemId)]
);

/**
 * What a reader said about Claude's help: this gloss, note, plain-words block or recap is wrong or should go
 * (`hide`, `wrong`), or this word is one they know (`known`, kept for every article). The server leaves
 * those out of that reader's assists from then on.
 */
export const assistFeedback = sqliteTable(
  "assist_feedback",
  {
    userId: text("user_id").notNull(),
    itemId: text("item_id").notNull(),
    kind: text("kind").notNull(),
    key: text("key").notNull(),
    action: text("action").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.itemId, table.kind, table.key] }), index("IDX_assist_feedback_item").on(table.userId, table.itemId)]
);

/** Bytes, as the Durable Object's SQLite takes and gives them. */
const bytes = customType<{ data: Buffer; driverData: ArrayBuffer }>({
  dataType: () => "blob",
  toDriver: (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer,
  fromDriver: (b) => Buffer.from(b),
});

/** The picture of a save that is one. Apart from the save, so the library list never carries it. */
export const pictures = sqliteTable(
  "pictures",
  {
    itemId: text("item_id").primaryKey(),
    userId: text("user_id").notNull(),
    type: text("type").notNull(),
    bytes: bytes("bytes").notNull(),
  },
  (table) => [index("IDX_pictures_user").on(table.userId)]
);
