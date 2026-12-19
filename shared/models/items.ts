import { bigint, index, jsonb, pgTable, varchar } from "drizzle-orm/pg-core";

/** Saved items, one row each. The item itself is kept whole in `data`. */
export const savedItems = pgTable(
  "saved_items",
  {
    id: varchar("id").primaryKey(),
    userId: varchar("user_id").notNull(),
    savedAt: bigint("saved_at", { mode: "number" }).notNull(),
    data: jsonb("data").notNull(),
  },
  (table) => [index("IDX_saved_items_user").on(table.userId, table.savedAt)]
);
