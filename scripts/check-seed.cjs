const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { DatabaseSync } = require("node:sqlite");
const { migrateDatabase } = require("./database-test-helpers.cjs");

// Compile the actual seed function, then exercise it against the real schema.
const filename = path.join(__dirname, "../src/main/db/seed.ts");
const compiled =
  Module.stripTypeScriptTypes(fs.readFileSync(filename, "utf8")).replace(
    "export function seedDatabase",
    "function seedDatabase",
  ) + "\nmodule.exports = { seedDatabase };";
const seedModule = new Module(filename, module);
seedModule.filename = filename;
seedModule.paths = module.paths;
seedModule._compile(compiled, filename);
const { seedDatabase } = seedModule.exports;

const db = new DatabaseSync(":memory:");
try {
  db.exec("PRAGMA foreign_keys = ON");
  migrateDatabase(db);
  assert.equal(seedDatabase(db).createdProjects, 4);
  const expected = {
    Project: 4,
    ProjectMilestone: 3,
    ProjectTask: 6,
    ProjectNotes: 2,
    ProjectCanvas: 1,
  };
  for (const [table, count] of Object.entries(expected)) {
    assert.equal(
      db.prepare(`SELECT count(*) AS n FROM ${table}`).get().n,
      count,
    );
    if (table !== "Project") {
      assert.equal(
        db
          .prepare(
            `SELECT count(*) AS n FROM ${table} WHERE projectID != 'seed-get-started'`,
          )
          .get().n,
        0,
      );
    }
  }
  assert.equal(
    db
      .prepare("SELECT name FROM Project WHERE projectID='seed-get-started'")
      .get().name,
    "Get Started",
  );
  assert.equal(
    db
      .prepare("SELECT status FROM ProjectTask WHERE taskID='seed-task-idea'")
      .get().status,
    "backlog",
  );
  for (const status of ["backlog", "todo", "doing", "done"]) {
    const rows = db
      .prepare(
        'SELECT "order" FROM ProjectTask WHERE projectID=? AND status=? ORDER BY "order"',
      )
      .all("seed-get-started", status);
    assert.deepEqual(
      rows.map((row) => row.order),
      rows.map((_row, index) => index),
    );
  }
  const canvas = db.prepare("SELECT * FROM ProjectCanvas").get();
  const nodes = JSON.parse(canvas.nodes);
  const edges = JSON.parse(canvas.edges);
  assert.equal(nodes.length, 5);
  assert.equal(edges.length, 4);
  for (const node of nodes) {
    assert.ok(Object.hasOwn(node, "color"));
    if (node.type === "task") {
      assert.ok(
        db
          .prepare(
            "SELECT taskID FROM ProjectTask WHERE taskID=? AND projectID=?",
          )
          .get(node.taskID, canvas.projectID),
      );
    } else {
      assert.equal(JSON.parse(node.content).type, "doc");
    }
  }
  for (const edge of edges) {
    assert.ok(nodes.some((node) => node.nodeID === edge.sourceNodeID));
    assert.ok(nodes.some((node) => node.nodeID === edge.targetNodeID));
    assert.ok(Object.hasOwn(edge, "color"));
  }
  db.exec(
    "UPDATE Project SET name='My edited example' WHERE projectID='seed-get-started'",
  );
  assert.equal(seedDatabase(db).createdProjects, 0);
  assert.equal(
    db
      .prepare("SELECT name FROM Project WHERE projectID='seed-get-started'")
      .get().name,
    "My edited example",
  );
  assert.equal(db.prepare("SELECT count(*) AS n FROM ProjectTask").get().n, 6);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);

  // A failed seed must not leave partially inserted projects behind.
  db.exec("DELETE FROM Project");
  db.exec(
    "INSERT INTO Project(projectID,name,createdAt,updatedAt) VALUES('existing','Existing','','')",
  );
  db.exec(
    "INSERT INTO ProjectTask(taskID,projectID,name,createdAt,updatedAt) VALUES('seed-task-explore','existing','Existing task','','')",
  );
  assert.throws(() => seedDatabase(db));
  assert.equal(db.prepare("SELECT count(*) AS n FROM Project").get().n, 1);
  assert.equal(
    db.prepare("SELECT count(*) AS n FROM ProjectMilestone").get().n,
    0,
  );
  console.log(
    "Seed checks passed: contents, references, repeat runs, preservation, and rollback.",
  );
} finally {
  db.close();
}
