import { defineConfig } from "drizzle-kit";

// The database is the Durable Object's own SQLite (server/worker.ts); migrations run when it starts.
export default defineConfig({
  out: "./drizzle",
  schema: ["./shared/models/auth.ts", "./shared/models/items.ts", "./shared/models/usage.ts"],
  dialect: "sqlite",
  driver: "durable-sqlite",
});
