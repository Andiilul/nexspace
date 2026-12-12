const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { migrateDatabase } = require("./database-test-helpers.cjs");
const { loadTs, createTestQueryDatabase } = require("./query-test-helpers.cjs");

async function main() {
  const db = new DatabaseSync(":memory:");
  let query;
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexspace-crud-"));
  const sentinel = path.join(directory, "source.txt");
  fs.writeFileSync(sentinel, "Source code must survive project deletion.");
  try {
    db.exec("PRAGMA foreign_keys=ON");
    migrateDatabase(db);
    query = createTestQueryDatabase(db);
    const common = { getQueryDatabase: () => query, randomUUID };
    const validation = loadTs("src/main/services/validation.ts", {}, [
      "assertID",
      "inputObject",
      "nameValue",
      "enumValue",
      "projectStatuses",
      "milestoneStatuses",
      "taskStatuses",
      "projectFields",
      "milestoneFields",
      "taskFields",
      "projectValues",
      "milestoneValues",
      "taskValues",
    ]);
    const relations = loadTs("src/main/services/relations.ts", {}, [
      "requireProject",
      "requireMilestone",
      "orderedMilestones",
      "writeMilestoneOrder",
    ]);
    const projects = loadTs(
      "src/main/services/project.service.ts",
      { ...common, ...validation },
      ["createProject", "updateProject", "deleteProject"],
    );
    const milestones = loadTs(
      "src/main/services/milestone.service.ts",
      { ...common, ...validation, ...relations },
      [
        "getMilestones",
        "getMilestoneById",
        "createMilestone",
        "updateMilestone",
        "deleteMilestone",
      ],
    );
    const { validateCanvasDocument } = loadTs(
      "src/shared/types/canvas.ts",
      {},
      ["validateCanvasDocument"],
    );
    const tasks = loadTs(
      "src/main/services/task.service.ts",
      { ...common, ...validation, ...relations, validateCanvasDocument },
      [
        "getTasks",
        "getTaskById",
        "createTask",
        "updateTask",
        "deleteTask",
        "moveTask",
      ],
    );
    const existing = loadTs(
      "src/main/services/service.ts",
      { ...common, ...tasks },
      [
        "getProjects",
        "getProjectById",
        "getProjectDetails",
        "saveProjects",
        "setTaskStatus",
      ],
    );
    const { validateNoteContent } = loadTs("src/shared/types/notes.ts", {}, [
      "validateNoteContent",
    ]);
    const notes = loadTs(
      "src/main/services/note.service.ts",
      { ...common, ...validation, ...relations, validateNoteContent },
      ["createNote"],
    );

    // Exercise the public preload API through registered IPC handlers.
    const handlers = new Map();
    const ipcMain = {
      handle(channel, handler) {
        assert.ok(!handlers.has(channel));
        handlers.set(channel, handler);
      },
    };
    loadTs(
      "src/main/ipc/crud.ipc.ts",
      {
        ipcMain,
        ...projects,
        ...milestones,
        ...tasks,
        ...existing,
        ...validation,
      },
      ["registerCrudIpc"],
    ).registerCrudIpc();
    loadTs(
      "src/main/ipc/projects.ipc.ts",
      {
        ipcMain,
        registerCrudIpc() {},
        ...existing,
        ...notes,
        saveCanvas() {
          throw new Error("Canvas out of scope");
        },
      },
      ["registerProjectsIpc"],
    ).registerProjectsIpc();
    let exposed;
    loadTs(
      "src/preload/index.ts",
      {
        contextBridge: {
          exposeInMainWorld(_name, api) {
            exposed = api;
          },
        },
        ipcRenderer: {
          invoke: (channel, ...args) =>
            Promise.resolve().then(() => {
              assert.ok(handlers.has(channel), channel);
              return handlers.get(channel)({}, ...args);
            }),
          send() {},
          on() {},
          removeListener() {},
        },
      },
      [],
    );
    const api = exposed.projects;

    const project = await api.create({
      name: " First project ",
      description: "Keep this",
      localdir: directory,
      github: "https://github.com/example/repo",
    });
    const other = await api.create({ name: "Second project" });
    const content = JSON.stringify({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Next session: finish the directory",
              marks: [{ type: "bold" }],
            },
          ],
        },
      ],
    });
    const note = await api.notes.create({
      projectID: project.projectID,
      title: " Next session ",
      content,
    });
    assert.equal(note.title, "Next session");
    assert.equal(note.content, content);
    assert.equal(
      (await api.details(project.projectID)).notes[0].noteID,
      note.noteID,
    );
    assert.equal((await api.details(other.projectID)).notes.length, 0);
    await assert.rejects(
      () =>
        api.notes.create({
          projectID: project.projectID,
          title: "Empty",
          content: '{"type":"doc","content":[]}',
        }),
      /kosong/,
    );
    await assert.rejects(
      () =>
        api.notes.create({
          projectID: project.projectID,
          title: "Broken",
          content: "invalid",
        }),
      /rich text/,
    );
    await assert.rejects(
      () =>
        api.notes.create({
          projectID: "missing",
          title: "No project",
          content,
        }),
      /Project tidak ditemukan/,
    );
    assert.notEqual(project.projectID, other.projectID);
    assert.equal(project.name, "First project");
    assert.equal(project.status, "planning");
    assert.equal(
      (await api.list({ search: "FIRST", status: "planning" })).length,
      1,
    );
    const patched = await api.update(project.projectID, {
      status: "in_progress",
      github: null,
    });
    assert.equal(patched.description, "Keep this");
    assert.equal(patched.localdir, directory);
    assert.equal(patched.github, null);
    assert.equal(patched.createdAt, project.createdAt);
    await assert.rejects(api.create({ name: " " }));
    await assert.rejects(
      api.create({ name: "Invalid URL", github: "javascript:alert(1)" }),
    );
    await assert.rejects(api.update(project.projectID, {}));
    await assert.rejects(
      api.update(project.projectID, { projectID: other.projectID }),
    );
    await assert.rejects(api.update("missing", { name: "Missing" }));

    const a = await api.milestones.create({
      projectID: project.projectID,
      name: "A",
    });
    const b = await api.milestones.create({
      projectID: project.projectID,
      name: "B",
      dueDate: "2026-12-10",
    });
    const c = await api.milestones.create({
      projectID: project.projectID,
      name: "C",
      order: 0,
    });
    assert.deepEqual(
      (await api.milestones.list(project.projectID)).map((m) => m.milestoneID),
      [c.milestoneID, a.milestoneID, b.milestoneID],
    );
    await api.milestones.update(project.projectID, b.milestoneID, {
      order: 0,
      description: "Moved",
    });
    assert.deepEqual(
      (await api.milestones.list(project.projectID)).map((m) => m.milestoneID),
      [b.milestoneID, c.milestoneID, a.milestoneID],
    );
    assert.deepEqual(
      (await api.milestones.list(project.projectID)).map((m) => m.order),
      [0, 1, 2],
    );
    assert.equal(
      (await api.milestones.get(project.projectID, b.milestoneID)).dueDate,
      "2026-12-10",
    );
    assert.equal(
      await api.milestones.get(other.projectID, a.milestoneID),
      null,
    );
    await assert.rejects(
      api.milestones.create({ projectID: "missing", name: "No parent" }),
    );
    await assert.rejects(
      api.milestones.create({
        projectID: project.projectID,
        name: "Bad date",
        dueDate: "2026-02-30",
      }),
    );
    await assert.rejects(
      api.milestones.update(other.projectID, a.milestoneID, {
        name: "Wrong project",
      }),
    );
    await assert.rejects(
      api.milestones.update(project.projectID, a.milestoneID, { order: 10 }),
    );
    assert.equal(
      (await api.milestones.get(project.projectID, a.milestoneID)).order,
      2,
    );

    const task = await api.tasks.create({
      projectID: project.projectID,
      milestoneID: a.milestoneID,
      name: " Write tests ",
      status: "doing",
    });
    const idea = await api.tasks.create({
      projectID: project.projectID,
      name: "An idea",
      status: "backlog",
    });
    assert.equal(idea.milestoneID, null);
    assert.equal(
      (
        await api.tasks.list(project.projectID, {
          search: "WRITE",
          status: "doing",
          milestoneID: a.milestoneID,
        })
      ).length,
      1,
    );
    assert.equal(
      (await api.tasks.list(project.projectID, { milestoneID: null })).length,
      1,
    );
    assert.equal((await api.tasks.list(other.projectID)).length, 0);
    const changedTask = await api.tasks.update(project.projectID, task.taskID, {
      status: "done",
      dueDate: "2026-12-11",
    });
    const movedTasks = await api.tasks.move(project.projectID, task.taskID, {
      status: "doing",
    });
    assert.equal(
      movedTasks.find((item) => item.taskID === task.taskID).status,
      "doing",
    );
    await api.tasks.move(project.projectID, task.taskID, { status: "done" });
    assert.equal(changedTask.name, "Write tests");
    assert.equal(changedTask.createdAt, task.createdAt);
    await api.tasks.update(project.projectID, task.taskID, {
      milestoneID: null,
    });
    await api.tasks.update(project.projectID, task.taskID, {
      milestoneID: a.milestoneID,
    });
    await assert.rejects(
      api.tasks.create({
        projectID: other.projectID,
        name: "Cross project",
        milestoneID: a.milestoneID,
      }),
    );
    await assert.rejects(
      api.tasks.update(other.projectID, task.taskID, { name: "Wrong project" }),
    );
    await assert.rejects(
      api.tasks.update(project.projectID, task.taskID, { status: "invalid" }),
    );
    await assert.rejects(api.tasks.delete(other.projectID, task.taskID));
    assert.equal(await api.tasks.get(other.projectID, task.taskID), null);

    await api.milestones.delete(project.projectID, a.milestoneID);
    assert.equal(
      (await api.tasks.get(project.projectID, task.taskID)).milestoneID,
      null,
    );
    assert.deepEqual(
      (await api.milestones.list(project.projectID)).map((m) => m.order),
      [0, 1],
    );

    const nodes = [
      {
        nodeID: "task-box",
        type: "task",
        taskID: task.taskID,
        x: 0,
        y: 0,
        width: 200,
        height: 150,
        color: null,
      },
      {
        nodeID: "note-box",
        type: "note",
        content: '{"type":"doc","content":[]}',
        x: 300,
        y: 0,
        width: 200,
        height: 150,
        color: null,
      },
    ];
    const edges = [
      {
        edgeID: "edge",
        sourceNodeID: "task-box",
        targetNodeID: "note-box",
        sourceHandle: null,
        targetHandle: null,
        color: null,
        label: null,
      },
    ];
    await query
      .insertInto("ProjectCanvas")
      .values({
        canvasID: "canvas",
        projectID: project.projectID,
        name: "Test canvas",
        nodes: JSON.stringify(nodes),
        edges: JSON.stringify(edges),
        createdAt: "",
        updatedAt: "",
      })
      .execute();
    await api.tasks.delete(project.projectID, task.taskID);
    assert.equal(await api.tasks.get(project.projectID, task.taskID), null);
    const canvas = await query
      .selectFrom("ProjectCanvas")
      .selectAll()
      .where("canvasID", "=", "canvas")
      .executeTakeFirstOrThrow();
    assert.deepEqual(
      JSON.parse(canvas.nodes).map((n) => n.nodeID),
      ["note-box"],
    );
    assert.deepEqual(JSON.parse(canvas.edges), []);
    assert.ok(await api.tasks.get(project.projectID, idea.taskID));

    // A failed canvas-reference cleanup rolls the task deletion back.
    await query
      .updateTable("ProjectCanvas")
      .set({ nodes: '[{"type":"unknown"}]' })
      .where("canvasID", "=", "canvas")
      .execute();
    await assert.rejects(api.tasks.delete(project.projectID, idea.taskID));
    assert.ok(await api.tasks.get(project.projectID, idea.taskID));
    await query
      .updateTable("ProjectCanvas")
      .set({ nodes: canvas.nodes })
      .where("canvasID", "=", "canvas")
      .execute();
    await api.tasks.create({
      projectID: project.projectID,
      milestoneID: b.milestoneID,
      name: "Cascade with milestone",
    });

    await query
      .insertInto("ProjectNotes")
      .values({
        noteID: "note",
        projectID: project.projectID,
        title: "Note",
        content: "{}",
        createdAt: "",
        updatedAt: "",
      })
      .execute();
    await api.delete(project.projectID);
    assert.equal(await api.get(project.projectID), null);
    assert.equal(await api.details(project.projectID), null);
    for (const table of [
      "ProjectMilestone",
      "ProjectTask",
      "ProjectNotes",
      "ProjectCanvas",
    ]) {
      assert.equal(
        db
          .prepare(`SELECT count(*) AS n FROM ${table} WHERE projectID=?`)
          .get(project.projectID).n,
        0,
      );
    }
    assert.ok(await api.get(other.projectID));
    assert.ok(fs.existsSync(sentinel));
    await assert.rejects(api.delete(project.projectID));
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    console.log(
      "CRUD checks passed through preload/IPC: project, milestone order, tasks, PATCH, validation, isolation, cascade, and canvas reference cleanup.",
    );
    if (process.env.NEXSPACE_TEST_RESULT)
      fs.writeFileSync(process.env.NEXSPACE_TEST_RESULT, "CRUD checks passed");
  } finally {
    await query?.destroy();
    db.close();
    fs.unlinkSync(sentinel);
    fs.rmdirSync(directory);
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
