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
