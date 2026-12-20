import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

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
