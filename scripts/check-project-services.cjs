const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const { migrateDatabase } = require("./database-test-helpers.cjs");
const {
  loadTs,
  createTestQueryDatabase,
  createTestTaskService,
} = require("./query-test-helpers.cjs");

async function main() {
  const db = new DatabaseSync(":memory:");
  let query;
  try {
    db.exec("PRAGMA foreign_keys=ON");
    migrateDatabase(db);
    loadTs("src/main/db/seed.ts", {}, ["seedDatabase"]).seedDatabase(db);
    query = createTestQueryDatabase(db);
    const service = loadTs(
      "src/main/services/service.ts",
      { getQueryDatabase: () => query, ...createTestTaskService(query) },
      [
        "getProjects",
        "getProjectById",
        "getProjectDetails",
        "saveProjects",
        "setTaskStatus",
      ],
    );
    assert.equal((await service.getProjects()).length, 4);
    assert.equal(
      (await service.getProjects({ search: "  STARTED  " })).length,
      1,
    );
    assert.equal((await service.getProjects({ status: "planning" })).length, 3);
    assert.equal(
      (await service.getProjects({ search: "Started", status: "planning" }))
        .length,
      0,
    );
    assert.equal((await service.getProjects({ search: "%" })).length, 0);
    assert.equal(
      (await service.getProjects({ search: "' OR 1=1 --" })).length,
      0,
    );
    assert.equal(await service.getProjectById("missing"), null);
    assert.equal(await service.getProjectDetails("missing"), null);
    const complete = await service.getProjectDetails("seed-get-started");
    assert.equal(complete.tasks.length, 6);
    assert.equal(complete.notes.length, 2);
    assert.equal(complete.canvases.length, 1);
    assert.deepEqual(
      complete.milestones.map((m) => m.order),
      [0, 1, 2],
    );
    db.exec(
      "UPDATE ProjectMilestone SET \"order\"=10 WHERE milestoneID='seed-discover'",
    );
    assert.equal(
      (await service.getProjectDetails("seed-get-started")).milestones.at(-1)
        .milestoneID,
      "seed-discover",
    );
    const empty = await service.getProjectDetails("seed-personal-website");
    for (const key of ["tasks", "notes", "milestones", "canvases"])
      assert.equal(empty[key].length, 0);
    await service.setTaskStatus("seed-get-started", "seed-task-plan", "done");
    assert.equal(
      (await service.getProjectDetails("seed-get-started")).tasks.find(
        (t) => t.taskID === "seed-task-plan",
      ).status,
      "done",
    );
    await assert.rejects(
      service.setTaskStatus("seed-personal-website", "seed-task-plan", "todo"),
    );
    await service.setTaskStatus(
      "seed-get-started",
      "seed-task-plan",
      "backlog",
    );
    assert.equal(
      (await service.getProjectDetails("seed-get-started")).tasks.find(
        (t) => t.taskID === "seed-task-plan",
      ).status,
      "backlog",
    );
    const before = complete.project.createdAt;
    db.prepare("UPDATE Project SET github=? WHERE projectID=?").run(
      "https://github.com/example/project",
      complete.project.projectID,
    );
    await service.saveProjects([
      {
        projectID: complete.project.projectID,
        name: "Edited",
        description: "Changed",
        status: "approved",
      },
    ]);
    assert.equal(
      (await service.getProjectById(complete.project.projectID)).createdAt,
      before,
    );
    assert.equal(
      (await service.getProjectById(complete.project.projectID)).github,
      "https://github.com/example/project",
    );
    await service.saveProjects([
      {
        projectID: "new",
        name: "New project",
        description: "",
        status: "planning",
      },
    ]);
    assert.equal((await service.getProjects()).length, 5);
    assert.equal((await service.getProjectById("new")).status, "planning");
    await assert.rejects(
      service.saveProjects([
        {
          projectID: "rollback",
          name: "Rollback",
          description: "",
          status: "planning",
        },
        { projectID: "bad", name: "Bad", description: "", status: "invalid" },
      ]),
    );
    assert.equal(await service.getProjectById("rollback"), null);
    await Promise.all([
      service.getProjectDetails("seed-get-started"),
      service.saveProjects([
        {
          projectID: "new",
          name: "Renamed",
          description: "",
          status: "completed",
        },
      ]),
      service.setTaskStatus("seed-get-started", "seed-task-plan", "doing"),
    ]);
    const streamed = [];
    for await (const row of query
      .selectFrom("Project")
      .select("projectID")
      .where("projectID", "=", "new")
      .stream())
      streamed.push(row.projectID);
    assert.deepEqual(streamed, ["new"]);
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    console.log(
      "Kysely project checks passed: filters, details, isolation, persistence, upsert, rollback, concurrency, and streaming.",
    );
    if (process.env.NEXSPACE_TEST_RESULT)
      require("node:fs").writeFileSync(
        process.env.NEXSPACE_TEST_RESULT,
        "Kysely project checks passed",
      );
  } finally {
    await query?.destroy();
    db.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
