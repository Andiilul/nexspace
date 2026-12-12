import { Kysely, SqliteDialect } from "kysely";
import type { DatabaseSync, SQLInputValue } from "node:sqlite";
import type { DatabaseSchema } from "./schema";

// Adapt node:sqlite to the small statement interface used by SqliteDialect.
// Both Kysely and migrations use the same native SQLite connection.
export function createQueryDatabase(
  connection: DatabaseSync,
): Kysely<DatabaseSchema> {
  return new Kysely<DatabaseSchema>({
    dialect: new SqliteDialect({
      database: {
        // The owner closes the native connection after Kysely.destroy().
        close() {},
        prepare(sql) {
          const statement = connection.prepare(sql);
          return {
            reader: statement.columns().length > 0,
            all: (parameters) =>
              statement.all(...(parameters as SQLInputValue[])),
            run: (parameters) =>
              statement.run(...(parameters as SQLInputValue[])),
            iterate: (parameters) =>
              statement.iterate(...(parameters as SQLInputValue[])),
          };
        },
      },
    }),
  });
}
