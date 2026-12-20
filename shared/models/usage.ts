import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** One row per counted action (a Claude call, a sign-up, a failed sign-in), for the limits in server/limits.ts. */
export const usageEvents = sqliteTable(
  "usage_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    kind: text("kind").notNull(),
    // A user id for Claude calls; an IP address for sign-ups and failed sign-ins.
    subject: text("subject").notNull(),
    // Milliseconds since the epoch.
    at: integer("at").notNull(),
  },
  (table) => [
    index("IDX_usage_kind_subject_at").on(table.kind, table.subject, table.at),
    index("IDX_usage_at").on(table.at),
  ]
);
