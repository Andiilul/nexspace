const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { migrateDatabase } = require("./database-test-helpers.cjs");
const {
  loadTs,
  createTestQueryDatabase,
  createTestTaskService,
} = require("./query-test-helpers.cjs");

async function main() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexspace-order-"));
  const filename = path.join(directory, "test.sqlite");
  let db = new DatabaseSync(filename);
  let query;
  try {
    db.exec("PRAGMA foreign_keys=ON");
    migrateDatabase(db);
    db.exec(
      "INSERT INTO Project(projectID,name,createdAt,updatedAt) VALUES('p','Project','',''),('other','Other','','')",
    );
    query = createTestQueryDatabase(db);
    let service = createTestTaskService(query);
    const a = await service.createTask({ projectID: "p", name: "A" });
    const b = await service.createTask({ projectID: "p", name: "B" });
    const c = await service.createTask({ projectID: "p", name: "C" });
    const other = await service.createTask({
      projectID: "other",
      name: "Other",
    });
    const column = async (status = "todo") => service.getTasks("p", { status });
    assert.deepEqual(
      (await column()).map((t) => t.order),
      [0, 1, 2],
    );
    await service.moveTask("p", c.taskID, {
      status: "todo",
      beforeTaskID: a.taskID,
    });
    assert.deepEqual(
      (await column()).map((t) => t.taskID),
      [c.taskID, a.taskID, b.taskID],
    );
    await service.moveTask("p", a.taskID, { status: "doing" });
    assert.deepEqual(
      (await column()).map((t) => t.order),
      [0, 1],
    );
    assert.equal((await column("doing"))[0].order, 0);
    await service.moveTask("p", b.taskID, {
      status: "doing",
      beforeTaskID: a.taskID,
    });
    assert.deepEqual(
      (await column("doing")).map((t) => t.taskID),
      [b.taskID, a.taskID],
    );
    const snapshot = await service.getTasks("p");
    await assert.rejects(
      service.moveTask("p", c.taskID, {
        status: "doing",
        beforeTaskID: other.taskID,
      }),
    );
    await assert.rejects(
      service.moveTask("other", a.taskID, { status: "todo" }),
    );
    await assert.rejects(service.moveTask("p", c.taskID, { status: "bad" }));
    assert.deepEqual(await service.getTasks("p"), snapshot);
    await service.updateTask("p", a.taskID, { status: "todo", order: 0 });
    assert.deepEqual(
      (await column()).map((t) => t.taskID),
      [a.taskID, c.taskID],
    );
    await service.updateTask("p", c.taskID, { description: "Keep order" });
    assert.equal((await service.getTaskById("p", c.taskID)).order, 1);
    const inserted = await service.createTask({
      projectID: "p",
      name: "Inserted",
      order: 1,
    });
    assert.deepEqual(
      (await column()).map((t) => t.taskID),
      [a.taskID, inserted.taskID, c.taskID],
    );
    await service.deleteTask("p", inserted.taskID);
    assert.deepEqual(
      (await column()).map((t) => t.order),
      [0, 1],
    );
    await assert.rejects(
      service.updateTask("p", a.taskID, { status: "done", order: 100 }),
    );
    assert.equal((await service.getTaskById("p", a.taskID)).status, "todo");
    await Promise.all([
      service.createTask({ projectID: "p", name: "Concurrent one" }),
      service.createTask({ projectID: "p", name: "Concurrent two" }),
    ]);
    assert.deepEqual(
      (await column()).map((t) => t.order),
      [0, 1, 2, 3],
    );
    const { previewTaskMove } = loadTs(
      "src/renderer/src/features/projects/components/kanban-order.ts",
      {},
      ["previewTaskMove"],
    );
    const before = await service.getTasks("p");
    // Neighbor reference keeps hidden tasks in their original relative order.
    const optimistic = previewTaskMove(before, c.taskID, "todo", a.taskID);
    const persisted = await service.moveTask("p", c.taskID, {
      status: "todo",
      beforeTaskID: a.taskID,
    });
    for (const row of persisted) {
      const preview = optimistic.find((t) => t.taskID === row.taskID);
      assert.equal(preview.status, row.status);
      assert.equal(preview.order, row.order);
    }
    await query.destroy();
    query = undefined;
    db.close();
    db = new DatabaseSync(filename);
    db.exec("PRAGMA foreign_keys=ON");
    migrateDatabase(db);
    query = createTestQueryDatabase(db);
    service = createTestTaskService(query);
    assert.equal((await column())[0].taskID, c.taskID);
    assert.deepEqual(
      (await column()).map((t) => t.order),
      [0, 1, 2, 3],
    );
    assert.equal((await service.getTasks("other"))[0].taskID, other.taskID);
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    console.log(
      "Task order checks passed: reorder, status moves, rollback, isolation, concurrency, filtered neighbors, and disk reopen.",
    );
  } finally {
    await query?.destroy();
    db.close();
    fs.unlinkSync(filename);
    fs.rmdirSync(directory);
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
