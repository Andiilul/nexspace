import type { DatabaseSync } from "node:sqlite";
import initialSchema from "./migrations/001-initial.sql?raw";
import taskStatusSchema from "./migrations/002-task-status.sql?raw";
import milestoneOrderSchema from "./migrations/003-milestone-order.sql?raw";
import taskOrderSchema from "./migrations/004-task-order.sql?raw";

import singleCanvasSchema from "./migrations/005-single-canvas.sql?raw";

const migrations = [
  { version: 1, sql: initialSchema },
  { version: 2, sql: taskStatusSchema },
  { version: 3, sql: milestoneOrderSchema },
  { version: 4, sql: taskOrderSchema },
  { version: 5, sql: singleCanvasSchema },
];
export const databaseSchemaVersion = migrations[migrations.length - 1].version;

export function migrateDatabase(db: DatabaseSync): void {
  db.exec("BEGIN IMMEDIATE");
  try {
    const current = Number(
      db.prepare("PRAGMA user_version").get()!.user_version,
    );
    if (current > migrations[migrations.length - 1].version) {
      throw new Error(
        "Database version is newer than this application supports.",
      );
    }
    for (const migration of migrations) {
      if (migration.version > current) {
        db.exec(migration.sql);
        db.exec(`PRAGMA user_version = ${migration.version}`);
      }
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
