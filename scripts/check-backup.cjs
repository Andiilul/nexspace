const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { DatabaseSync, backup } = require("node:sqlite");
const { createHash, randomUUID } = require("node:crypto");
const { zipSync, unzipSync, strToU8, strFromU8 } = require("fflate");
const {
  migrateDatabase,
  initialSchema,
} = require("./database-test-helpers.cjs");
const { loadTs } = require("./query-test-helpers.cjs");
const service = loadTs(
  "src/main/services/backup.service.ts",
  {
    backup,
    DatabaseSync,
    createHash,
    randomUUID,
    mkdtempSync: fs.mkdtempSync,
    readFileSync: fs.readFileSync,
    writeFileSync: fs.writeFileSync,
    renameSync: fs.renameSync,
    rmSync: fs.rmSync,
    rmdirSync: fs.rmdirSync,
    statSync: fs.statSync,
    tmpdir: os.tmpdir,
    join: path.join,
    resolve: path.resolve,
    zipSync,
    unzipSync,
    strToU8,
    strFromU8,
    migrateDatabase,
    databaseSchemaVersion: 5,
    backupStorageKeys: ["nexspace.mock.profile", "nexspace.mock.preferences"],
  },
  [
    "writeWorkspaceBackup",
    "prepareWorkspaceBackup",
    "restoreWorkspaceData",
    "cleanupBackup",
  ],
);

async function main() {
  const directory = fs.mkdtempSync(
    path.join(os.tmpdir(), "nexspace-backup-test-"),
  );
  let live;
  const prepared = [];
  try {
    const livePath = path.join(directory, "live.sqlite");
    live = new DatabaseSync(livePath);
    live.exec("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL");
    migrateDatabase(live);
    loadTs("src/main/db/seed.ts", {}, ["seedDatabase"]).seedDatabase(live);
    const original = live
      .prepare("SELECT * FROM Project ORDER BY projectID")
      .all();
    const storage = {
      "nexspace.mock.profile": JSON.stringify({
        name: "Test",
        role: "Dev",
        email: "test@example.com",
        bio: "Local",
      }),
      "nexspace.mock.preferences": JSON.stringify({
        palette: "forest",
        themeMode: "dark",
        noteReminder: true,
      }),
    };
    const file = path.join(directory, "workspace.nexspace-backup");
    await service.writeWorkspaceBackup(live, file, storage, "0.1.0");
    const files = unzipSync(fs.readFileSync(file));
    assert.deepEqual(Object.keys(files).sort(), [
      "manifest.json",
      "workspace.json",
      "workspace.sqlite",
    ]);
    const candidate = service.prepareWorkspaceBackup(file, path.basename(file));
    prepared.push(candidate);
    assert.equal(candidate.preview.counts.projects, original.length);
    assert.equal(candidate.preview.migrated, false);
    assert.deepEqual(candidate.storage, storage);
    live.exec("UPDATE Project SET name='Changed after backup'");
    const changed = live
      .prepare("SELECT * FROM Project ORDER BY projectID")
      .all();
    // A failure during insertion must roll back all deletions as well.
    live.exec(
      "CREATE TRIGGER fail_restore BEFORE INSERT ON Project BEGIN SELECT RAISE(ABORT, 'simulated failure'); END",
    );
    assert.throws(
      () => service.restoreWorkspaceData(live, candidate),
      /simulated failure/,
    );
    assert.deepEqual(
      live.prepare("SELECT * FROM Project ORDER BY projectID").all(),
      changed,
    );
    live.exec("DROP TRIGGER fail_restore");
    service.restoreWorkspaceData(live, candidate);
    assert.deepEqual(
      live.prepare("SELECT * FROM Project ORDER BY projectID").all(),
      original,
    );
    assert.equal(live.prepare("PRAGMA foreign_key_check").all().length, 0);
    assert.ok(
      live.prepare("SELECT count(*) AS n FROM ProjectTask").get().n > 0,
    );
    assert.ok(
      live.prepare("SELECT count(*) AS n FROM ProjectCanvas").get().n > 0,
    );

    function changedArchive(name, change) {
      const entries = unzipSync(fs.readFileSync(file));
      change(entries);
      const result = path.join(directory, name + ".nexspace-backup");
      fs.writeFileSync(result, zipSync(entries));
      return result;
    }
    for (const [field, value, expected] of [
      ["databaseSchemaVersion", 999, /newer/],
      ["backupFormatVersion", 99, /Unsupported/],
      ["databaseSha256", "bad", /checksum/],
    ]) {
      const invalid = changedArchive(field, (entries) => {
        const manifest = JSON.parse(strFromU8(entries["manifest.json"]));
        manifest[field] = value;
        entries["manifest.json"] = strToU8(JSON.stringify(manifest));
      });
      assert.throws(
        () => service.prepareWorkspaceBackup(invalid, "invalid"),
        expected,
      );
    }
    const traversal = changedArchive("traversal", (entries) => {
      entries["../escape.txt"] = strToU8("no");
    });
    assert.throws(
      () => service.prepareWorkspaceBackup(traversal, "invalid"),
      /Unexpected/,
    );
    const incomplete = changedArchive("incomplete", (entries) => {
      delete entries["workspace.sqlite"];
    });
    assert.throws(
      () => service.prepareWorkspaceBackup(incomplete, "invalid"),
      /complete/,
    );
    fs.writeFileSync(path.join(directory, "broken"), "broken zip");
    assert.throws(() =>
      service.prepareWorkspaceBackup(path.join(directory, "broken"), "broken"),
    );
    assert.deepEqual(
      live.prepare("SELECT * FROM Project ORDER BY projectID").all(),
      original,
    );

    const legacy = new DatabaseSync(path.join(directory, "legacy.sqlite"));
    try {
      legacy.exec(initialSchema);
      legacy.exec("PRAGMA user_version=1");
      legacy
        .prepare(
          "INSERT INTO Project(projectID,name,createdAt,updatedAt) VALUES ('old','Older project','2025-01-01','2025-01-01')",
        )
        .run();
      legacy
        .prepare(
          "INSERT INTO ProjectTask(taskID,projectID,name,scope,createdAt,updatedAt) VALUES ('old-task','old','Idea','backlog','2025-01-01','2025-01-01')",
        )
        .run();
      const oldFile = path.join(directory, "legacy.nexspace-backup");
      await service.writeWorkspaceBackup(legacy, oldFile, storage, "0.0.1");
      const migrated = service.prepareWorkspaceBackup(oldFile, "legacy");
      prepared.push(migrated);
      assert.equal(migrated.preview.migrated, true);
      service.restoreWorkspaceData(live, migrated);
      const task = live.prepare("SELECT * FROM ProjectTask").get();
      assert.equal(task.status, "backlog");
      assert.equal(task.order, 0);
      assert.equal(live.prepare("PRAGMA user_version").get().user_version, 5);
    } finally {
      legacy.close();
    }
    console.log(
      "Backup checks passed: ZIP round trip, WAL snapshot, profile/preferences, migration v1→v5, rollback, future versions, corruption, checksum, traversal, incomplete files.",
    );
  } finally {
    live?.close();
    for (const candidate of prepared) service.cleanupBackup(candidate);
    const resolved = path.resolve(directory);
    assert.equal(path.dirname(resolved), path.resolve(os.tmpdir()));
    assert.ok(path.basename(resolved).startsWith("nexspace-backup-test-"));
    fs.rmSync(resolved, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
