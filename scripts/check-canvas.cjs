const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const { migrateDatabase } = require("./database-test-helpers.cjs");
const { loadTs, createTestQueryDatabase } = require("./query-test-helpers.cjs");

async function main() {
  const db = new DatabaseSync(":memory:");
  let query;
  try {
    db.exec("PRAGMA foreign_keys=ON");
    migrateDatabase(db);
    loadTs("src/main/db/seed.ts", {}, ["seedDatabase"]).seedDatabase(db);
    query = createTestQueryDatabase(db);
    const { validateCanvasDocument } = loadTs(
      "src/shared/types/canvas.ts",
      {},
      ["validateCanvasDocument"],
    );
    const { getCanvas, saveCanvasBackground, saveCanvas, saveCanvasViewport } =
      loadTs(
        "src/main/services/canvas.service.ts",
        {
          getQueryDatabase: () => query,
          validateCanvasDocument,
          randomUUID: require("node:crypto").randomUUID,
        },
        [
          "saveCanvas",
          "saveCanvasViewport",
          "getCanvas",
          "saveCanvasBackground",
        ],
      );
    const original = db.prepare("SELECT * FROM ProjectCanvas").get();
    const input = {
      canvasID: original.canvasID,
      projectID: original.projectID,
      name: "Edited canvas",
      schemaVersion: 1,
      nodes: JSON.parse(original.nodes),
      edges: JSON.parse(original.edges),
      viewport: { x: 20, y: -30, zoom: 1.25 },
    };
    input.nodes[0].x = 400;
    input.nodes[0].color = "#BEA0F3";
    input.nodes[0].backgroundColor = "#222222";
    input.nodes[0].textColor = "#FFFFFF";
    input.edges[0].textColor = "#345678";
    const saved = await saveCanvas(input);
    assert.equal(saved.createdAt, original.createdAt);
    assert.equal(JSON.parse(saved.nodes)[0].x, 400);
    assert.equal(JSON.parse(saved.nodes)[0].color, "#BEA0F3");
    assert.equal(JSON.parse(saved.nodes)[0].backgroundColor, "#222222");
    assert.equal(JSON.parse(saved.nodes)[0].textColor, "#FFFFFF");
    assert.equal(JSON.parse(saved.edges)[0].textColor, "#345678");
    assert.deepEqual(JSON.parse(saved.viewport), input.viewport);
    assert.equal(saved.name, "Edited canvas");
    const camera = { x: -120, y: 90, zoom: 0.75 };
    await saveCanvasViewport(input.projectID, input.canvasID, camera);
    const cameraSaved = db
      .prepare("SELECT * FROM ProjectCanvas WHERE canvasID=?")
      .get(input.canvasID);
    assert.deepEqual(JSON.parse(cameraSaved.viewport), camera);
    for (const key of ["nodes", "edges", "name", "updatedAt"])
      assert.equal(cameraSaved[key], saved[key]);
    await assert.rejects(
      saveCanvasViewport("seed-personal-website", input.canvasID, camera),
      /ditemukan/,
    );
    await assert.rejects(
      saveCanvasViewport(input.projectID, input.canvasID, {
        x: 0,
        y: 0,
        zoom: 8,
      }),
      /Format canvas/,
    );

    await assert.rejects(
      saveCanvas({ ...input, projectID: "seed-personal-website" }),
      /bukan milik/,
    );
    await assert.rejects(
      saveCanvas({
        ...input,
        canvasID: "foreign-task",
        projectID: "seed-personal-website",
      }),
      /project yang sama/,
    );
    const before = db
      .prepare("SELECT * FROM ProjectCanvas WHERE canvasID=?")
      .get(input.canvasID);
    for (const invalid of [
      { ...input, nodes: [{ ...input.nodes[0], backgroundColor: "bad" }] },
      { ...input, nodes: [{ ...input.nodes[0], textColor: "#zzzzzz" }] },
      { ...input, edges: [{ ...input.edges[0], textColor: "bad" }] },
      { ...input, schemaVersion: 2 },
      { ...input, nodes: [...input.nodes, input.nodes[0]] },
      { ...input, edges: [{ ...input.edges[0], targetNodeID: "missing" }] },
      { ...input, nodes: [{ ...input.nodes[0], content: "not JSON" }] },
      { ...input, viewport: { x: 0, y: 0, zoom: -1 } },
    ])
      await assert.rejects(saveCanvas(invalid));
    assert.deepEqual(
      db
        .prepare("SELECT * FROM ProjectCanvas WHERE canvasID=?")
        .get(input.canvasID),
      before,
    );
    await saveCanvas({
      canvasID: "new",
      projectID: "seed-personal-website",
      name: "New canvas",
      nodes: [],
      edges: [],
      viewport: { x: 0, y: 0, zoom: 1 },
      schemaVersion: 1,
    });
    assert.equal(
      db.prepare("SELECT name FROM ProjectCanvas WHERE canvasID=?").get("new")
        .name,
      "New canvas",
    );
    const first = await getCanvas(input.projectID);
    const second = await getCanvas(input.projectID);
    assert.equal(first.canvasID, second.canvasID);
    assert.equal(first.background, "#FFFFFF");
    await saveCanvasBackground(input.projectID, first.canvasID, "#EFEFEF");
    assert.equal((await getCanvas(input.projectID)).background, "#EFEFEF");
    await assert.rejects(
      saveCanvas({ ...input, canvasID: "second-board" }),
      /sudah memiliki/,
    );
    await assert.rejects(
      saveCanvasBackground("seed-personal-website", first.canvasID, "#FFFFFF"),
      /ditemukan/,
    );
    await assert.rejects(
      saveCanvasBackground(input.projectID, first.canvasID, "pink"),
      /tidak valid/,
    );
    await saveCanvas({ ...input, nodes: [], edges: [] });
    assert.equal(
      db.prepare("SELECT count(*) AS n FROM ProjectTask").get().n,
      6,
    );
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    console.log(
      "Kysely canvas checks passed: returning, persistence, colors, viewport, references, isolation, and task preservation.",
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
