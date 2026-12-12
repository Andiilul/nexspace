const fs = require("node:fs");
const path = require("node:path");
const { stripTypeScriptTypes } = require("node:module");

const directory = path.join(__dirname, "../src/main/db");
const initialSchema = fs.readFileSync(
  path.join(directory, "migrations/001-initial.sql"),
  "utf8",
);
const taskStatusSchema = fs.readFileSync(
  path.join(directory, "migrations/002-task-status.sql"),
  "utf8",
);
const milestoneOrderSchema = fs.readFileSync(
  path.join(directory, "migrations/003-milestone-order.sql"),
  "utf8",
);
const taskOrderSchema = fs.readFileSync(
  path.join(directory, "migrations/004-task-order.sql"),
  "utf8",
);
const singleCanvasSchema = fs.readFileSync(
  path.join(directory, "migrations/005-single-canvas.sql"),
  "utf8",
);
const source = stripTypeScriptTypes(
  fs.readFileSync(path.join(directory, "migrate.ts"), "utf8"),
)
  .replace(/^import .+ from ["'].+\?raw["'];?\s*$/gm, "")
  .replace("export function migrateDatabase", "function migrateDatabase")
  .replace("export const databaseSchemaVersion", "const databaseSchemaVersion");
const migrateDatabase = new Function(
  "initialSchema",
  "taskStatusSchema",
  "milestoneOrderSchema",
  "taskOrderSchema",
  "singleCanvasSchema",
  `${source}\nreturn migrateDatabase;`,
)(
  initialSchema,
  taskStatusSchema,
  milestoneOrderSchema,
  taskOrderSchema,
  singleCanvasSchema,
);

module.exports = { migrateDatabase, initialSchema };
