const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const {
  migrateDatabase,
  initialSchema,
} = require("./database-test-helpers.cjs");

const db = new DatabaseSync(":memory:");
try {
  db.exec("PRAGMA foreign_keys=ON");
  db.exec(initialSchema);
  db.exec("PRAGMA user_version=1");
  db.exec(
    "INSERT INTO Project(projectID,name,createdAt,updatedAt) VALUES('p','Existing project','created','updated')",
  );
  db.exec(
    "INSERT INTO ProjectMilestone(milestoneID,projectID,name,createdAt,updatedAt) VALUES('m','p','Existing milestone','','')",
  );
  db.exec(
    "INSERT INTO ProjectMilestone(milestoneID,projectID,name,createdAt,updatedAt) VALUES('m2','p','Second milestone','','')",
  );
  db.exec(
    "INSERT INTO Project(projectID,name,createdAt,updatedAt) VALUES('other','Other project','','')",
  );
  db.exec(
    "INSERT INTO ProjectMilestone(milestoneID,projectID,name,createdAt,updatedAt) VALUES('other-m','other','Separate order','','')",
  );
  const insert = db.prepare(
    "INSERT INTO ProjectTask(taskID,projectID,milestoneID,name,description,dueDate,status,scope,createdAt,updatedAt) VALUES(?,?,?,?,?,?,?,?,?,?)",
  );
  for (const scope of ["backlog", "committed"]) {
    for (const status of ["todo", "doing", "done"]) {
      insert.run(
        `${scope}-${status}`,
        "p",
        "m",
        "Keep name",
        "Keep description",
        "2026-12-10",
        status,
        scope,
        "created",
        "updated",
      );
    }
  }
  db.exec(`INSERT INTO ProjectCanvas(canvasID,projectID,name,nodes,createdAt,updatedAt)
    VALUES('c','p','Canvas','[{"type":"task","taskID":"backlog-done"}]','','')`);
  db.exec(
    "INSERT INTO ProjectCanvas(canvasID,projectID,name,createdAt,updatedAt) VALUES('older','p','Archived board','','')",
  );
  migrateDatabase(db);
  assert.equal(
    db
      .prepare("SELECT COUNT(*) AS n FROM ProjectCanvas WHERE projectID=?")
      .get("p").n,
    1,
  );
  assert.equal(
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM ProjectCanvasArchive WHERE projectID=?",
      )
      .get("p").n,
    2,
  );
  assert.equal(db.prepare("PRAGMA user_version").get().user_version, 5);
  assert.ok(
    db
      .prepare("PRAGMA table_info(ProjectTask)")
      .all()
      .some((column) => column.name === "order"),
  );
  for (const status of ["backlog", "todo", "doing", "done"]) {
    const rows = db
      .prepare(
        'SELECT "order" FROM ProjectTask WHERE projectID=? AND status=? ORDER BY "order"',
      )
      .all("p", status);
    assert.deepEqual(
      rows.map((row) => row.order),
      rows.map((_row, index) => index),
    );
  }
  assert.throws(() => db.exec('UPDATE ProjectTask SET "order"=-1'));
  assert.equal(
    db
      .prepare('SELECT "order" FROM ProjectMilestone WHERE milestoneID=?')
      .get("m").order,
    0,
  );
  assert.equal(
    db
      .prepare('SELECT "order" FROM ProjectMilestone WHERE milestoneID=?')
      .get("m2").order,
    1,
  );
  assert.equal(
    db
      .prepare('SELECT "order" FROM ProjectMilestone WHERE milestoneID=?')
      .get("other-m").order,
    0,
  );
  assert.throws(() => db.exec('UPDATE ProjectMilestone SET "order" = -1'));
  assert.ok(
    !db
      .prepare("PRAGMA table_info(ProjectTask)")
      .all()
      .some((c) => c.name === "scope"),
  );
  for (const scope of ["backlog", "committed"]) {
    for (const status of ["todo", "doing", "done"]) {
      const task = db
        .prepare("SELECT * FROM ProjectTask WHERE taskID=?")
        .get(`${scope}-${status}`);
      assert.equal(
        task.status,
        scope === "backlog" && status === "todo" ? "backlog" : status,
      );
      assert.equal(task.name, "Keep name");
      assert.equal(task.description, "Keep description");
      assert.equal(task.dueDate, "2026-12-10");
      assert.equal(task.projectID, "p");
      assert.equal(task.milestoneID, "m");
      assert.equal(task.createdAt, "created");
      assert.equal(task.updatedAt, "updated");
    }
  }
  migrateDatabase(db);
  assert.equal(db.prepare("SELECT count(*) AS n FROM ProjectTask").get().n, 6);
  assert.equal(
    JSON.parse(db.prepare("SELECT nodes FROM ProjectCanvas").get().nodes)[0]
      .taskID,
    "backlog-done",
  );
  db.exec("DELETE FROM ProjectMilestone WHERE milestoneID='m'");
  assert.equal(
    db
      .prepare(
        "SELECT count(*) AS n FROM ProjectTask WHERE milestoneID IS NULL",
      )
      .get().n,
    6,
  );
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  db.exec("DELETE FROM Project WHERE projectID='p'");
  assert.equal(db.prepare("SELECT count(*) AS n FROM ProjectTask").get().n, 0);
  assert.equal(
    db.prepare("SELECT count(*) AS n FROM ProjectCanvas").get().n,
    0,
  );
  db.exec("PRAGMA user_version=99");
  assert.throws(() => migrateDatabase(db), /newer/);
  assert.equal(db.prepare("PRAGMA user_version").get().user_version, 99);
  console.log(
    "Migration checks passed: status mapping, preserved data, repeat runs, trigger, cascade, and version guard.",
  );
} finally {
  db.close();
}
