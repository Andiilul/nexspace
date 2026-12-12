import { app } from "electron";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { migrateDatabase } from "./migrate";
import { createQueryDatabase } from "./query";
import type { Kysely } from "kysely";
import type { DatabaseSchema } from "./schema";

let database: DatabaseSync | undefined;
let queryDatabase: Kysely<DatabaseSchema> | undefined;

export function initializeDatabase(): DatabaseSync {
  if (database) return database;
  // Keep application data separate from Chromium's storage directories.
  const directory = join(app.getPath("userData"), "database");
  mkdirSync(directory, { recursive: true });
  const connection = new DatabaseSync(join(directory, "nexspace.sqlite"));
  try {
    connection.exec(
      "PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;",
    );
    migrateDatabase(connection);
    queryDatabase = createQueryDatabase(connection);
    database = connection;
    return connection;
  } catch (error) {
    connection.close();
    throw error;
  }
}

export function getDatabase(): DatabaseSync {
  if (!database) throw new Error("Database has not been initialized.");
  return database;
}

export function getQueryDatabase(): Kysely<DatabaseSchema> {
  if (!queryDatabase) throw new Error("Database has not been initialized.");
  return queryDatabase;
}

export async function closeDatabase(): Promise<void> {
  const query = queryDatabase;
  const connection = database;
  queryDatabase = undefined;
  database = undefined;
  try {
    if (query) {
      // Wait for earlier queries/transactions on the single connection to finish.
      await query.connection().execute(async () => {});
      await query.destroy();
    }
  } finally {
    connection?.close();
  }
}
