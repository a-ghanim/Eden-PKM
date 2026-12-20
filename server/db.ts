import { drizzle, type DrizzleSqliteDODatabase } from "drizzle-orm/durable-sqlite";
import { migrate } from "drizzle-orm/durable-sqlite/migrator";
import migrations from "../drizzle/migrations";
import * as schema from "@shared/schema";

// Assigned once, by openDatabase(), before the server takes its first request.
export let db: DrizzleSqliteDODatabase<typeof schema>;

/** Opens the Durable Object's own SQLite and brings it up to the schema (drizzle/). */
export async function openDatabase(storage: DurableObjectStorage) {
  db = drizzle(storage, { schema });
  await migrate(db, migrations);
}
