const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { migrateDatabase } = require("./database-test-helpers.cjs");
const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys = ON");
const sql = fs.readFileSync(
  path.join(__dirname, "../src/main/db/migrations/001-initial.sql"),
  "utf8",
);
try {
  db.exec("BEGIN");
  db.exec(sql);
  db.exec("ROLLBACK");
  assert.equal(
    db
      .prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table'")
      .get().n,
    0,
  );
  migrateDatabase(db);
  const stamp = "2026-11-30T00:00:00.000Z";
  const project = db.prepare(
    "INSERT INTO Project(projectID,name,createdAt,updatedAt) VALUES(?,?,?,?)",
  );
  project.run("p1", "One", stamp, stamp);
  project.run("p2", "Two", stamp, stamp);
  db.prepare(
    "INSERT INTO ProjectMilestone(milestoneID,projectID,name,createdAt,updatedAt) VALUES(?,?,?,?,?)",
  ).run("m1", "p1", "Milestone", stamp, stamp);
  const task = db.prepare(
    "INSERT INTO ProjectTask(taskID,projectID,milestoneID,name,createdAt,updatedAt) VALUES(?,?,?,?,?,?)",
  );
  task.run("t1", "p1", "m1", "Task", stamp, stamp);
  task.run("t2", "p1", null, "No milestone", stamp, stamp);
  assert.throws(() =>
    task.run("bad", "p2", "m1", "Wrong project", stamp, stamp),
  );
  assert.throws(() =>
    task.run("bad", null, null, "Missing project", stamp, stamp),
  );
  assert.throws(() =>
    db.exec("UPDATE ProjectTask SET status = 'invalid' WHERE taskID = 't1'"),
  );
  db.exec("DELETE FROM ProjectMilestone WHERE milestoneID='m1'");
  assert.equal(
    db.prepare("SELECT milestoneID FROM ProjectTask WHERE taskID='t1'").get()
      .milestoneID,
    null,
  );
  assert.equal(
    db.prepare("SELECT projectID FROM ProjectTask WHERE taskID='t1'").get()
      .projectID,
    "p1",
  );
  const canvas = db.prepare(
    "INSERT INTO ProjectCanvas(canvasID,projectID,name,createdAt,updatedAt) VALUES(?,?,?,?,?)",
  );
  canvas.run("c1", "p1", "Canvas", stamp, stamp);
  assert.equal(
    db.prepare("SELECT nodes FROM ProjectCanvas WHERE canvasID='c1'").get()
      .nodes,
    "[]",
  );
  assert.throws(() =>
    db.exec("UPDATE ProjectCanvas SET nodes='{}' WHERE canvasID='c1'"),
  );
  db.exec("DELETE FROM ProjectCanvas WHERE canvasID='c1'");
  assert.equal(db.prepare("SELECT count(*) AS n FROM ProjectTask").get().n, 2);
  canvas.run("c2", "p1", "Another canvas", stamp, stamp);
  db.prepare(
    "INSERT INTO ProjectNotes(noteID,projectID,title,content,createdAt,updatedAt) VALUES(?,?,?,?,?,?)",
  ).run("n1", "p1", "Note", "{}", stamp, stamp);
  db.prepare(
    "INSERT INTO ProjectMilestone(milestoneID,projectID,name,createdAt,updatedAt) VALUES(?,?,?,?,?)",
  ).run("m2", "p1", "Milestone", stamp, stamp);
  task.run("t3", "p1", "m2", "Cascade task", stamp, stamp);
  db.exec("DELETE FROM Project WHERE projectID='p1'");
  for (const table of [
    "ProjectTask",
    "ProjectMilestone",
    "ProjectNotes",
    "ProjectCanvas",
  ]) {
    assert.equal(db.prepare(`SELECT count(*) AS n FROM ${table}`).get().n, 0);
  }
  assert.equal(db.prepare("SELECT count(*) AS n FROM Project").get().n, 1);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  const result = `Database checks passed (Node ${process.versions.node}, SQLite ${db.prepare("SELECT sqlite_version() AS v").get().v})`;
  if (process.env.NEXSPACE_DB_CHECK_OUTPUT)
    fs.writeFileSync(process.env.NEXSPACE_DB_CHECK_OUTPUT, result);
  console.log(result);
} finally {
  db.close();
}
