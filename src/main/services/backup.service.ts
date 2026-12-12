import { backup, DatabaseSync } from "node:sqlite";
import { createHash, randomUUID } from "node:crypto";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  renameSync,
  rmSync,
  rmdirSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import { migrateDatabase, databaseSchemaVersion } from "../db/migrate";
import {
  backupStorageKeys,
  type BackupStorage,
  type BackupManifest,
  type BackupPreview,
} from "../../shared/types/backup";

const maxBytes = 128 * 1024 * 1024;
const tables = [
  "Profile",
  "Project",
  "ProjectMilestone",
  "ProjectTask",
  "ProjectNotes",
  "ProjectCanvas",
  "ProjectCanvasArchive",
];
export interface PreparedBackup {
  directory: string;
  databasePath: string;
  storage: BackupStorage;
  preview: BackupPreview;
}
export function validateBackupStorage(value: unknown): BackupStorage {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid workspace preferences.");
  const result = {} as BackupStorage;
  for (const key of backupStorageKeys) {
    const raw = (value as BackupStorage)[key];
    if (raw !== null) {
      if (typeof raw !== "string" || raw.length > 32_000)
        throw new Error("Invalid workspace preferences.");
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed) ||
        Object.values(parsed).some(
          (item) =>
            item !== null &&
            !["string", "boolean", "number"].includes(typeof item),
        )
      )
        throw new Error("Invalid workspace preferences.");
      if (
        key === "nexspace.mock.profile" &&
        ["name", "role", "email", "bio"].some(
          (field) => typeof parsed[field] !== "string",
        )
      )
        throw new Error("Invalid profile.");
    }
    result[key] = raw;
  }
  return result;
}
function digest(bytes: Uint8Array) {
  return createHash("sha256").update(bytes).digest("hex");
}
function version(db: DatabaseSync) {
  return Number(db.prepare("PRAGMA user_version").get()!.user_version);
}
function validDatabase(db: DatabaseSync) {
  const checks = db.prepare("PRAGMA integrity_check").all();
  if (
    checks.length !== 1 ||
    checks[0].integrity_check !== "ok" ||
    db.prepare("PRAGMA foreign_key_check").all().length
  )
    throw new Error(
      "The backup database is damaged or has invalid relationships.",
    );
}
function columns(db: DatabaseSync, table: string) {
  return db
    .prepare(`PRAGMA table_info("${table}")`)
    .all()
    .map((row) => String(row.name));
}
export function cleanupBackup(
  prepared: Pick<PreparedBackup, "directory" | "databasePath">,
) {
  for (const file of [
    prepared.databasePath,
    prepared.databasePath + "-wal",
    prepared.databasePath + "-shm",
    prepared.databasePath + "-journal",
  ])
    rmSync(file, { force: true });
  rmdirSync(prepared.directory);
}
/** SQLite's backup API includes committed data still present in the WAL. */
export async function writeWorkspaceBackup(
  db: DatabaseSync,
  path: string,
  storage: BackupStorage,
  appVersion: string,
): Promise<void> {
  storage = validateBackupStorage(storage);
  const livePath = db
    .prepare("PRAGMA database_list")
    .all()
    .find((row) => row.name === "main")?.file;
  if (
    typeof livePath === "string" &&
    livePath &&
    [livePath, livePath + "-wal", livePath + "-shm"].some(
      (file) => resolve(file).toLowerCase() === resolve(path).toLowerCase(),
    )
  )
    throw new Error("Choose a backup file outside the active database files.");
  const directory = mkdtempSync(join(tmpdir(), "nexspace-backup-"));
  const databasePath = join(directory, "workspace.sqlite");
  const output = path + "." + randomUUID() + ".tmp";
  try {
    await backup(db, databasePath);
    if (statSync(databasePath).size > maxBytes)
      throw new Error("The workspace exceeds the 128 MB backup limit.");
    const bytes = readFileSync(databasePath);
    const manifest: BackupManifest = {
      application: "nexspace",
      backupFormatVersion: 1,
      databaseSchemaVersion: version(db),
      appVersion,
      createdAt: new Date().toISOString(),
      databaseSha256: digest(bytes),
    };
    const archive = zipSync({
      "manifest.json": strToU8(JSON.stringify(manifest)),
      "workspace.sqlite": bytes,
      "workspace.json": strToU8(JSON.stringify(storage)),
    });
    writeFileSync(output, archive, { flag: "wx" });
    renameSync(output, path);
  } finally {
    rmSync(output, { force: true });
    cleanupBackup({ directory, databasePath });
  }
}
export function prepareWorkspaceBackup(
  path: string,
  fileName: string,
): PreparedBackup {
  if (statSync(path).size > maxBytes)
    throw new Error("The backup exceeds the 128 MB limit.");
  const bytes = readFileSync(path);
  let total = 0;
  const allowed = new Set([
    "manifest.json",
    "workspace.sqlite",
    "workspace.json",
  ]);
  const seen = new Set<string>();
  const files = unzipSync(bytes, {
    filter: (file) => {
      if (!allowed.has(file.name) || seen.has(file.name))
        throw new Error("Unexpected file in backup.");
      seen.add(file.name);
      total += file.originalSize;
      if (
        total > maxBytes ||
        (file.name !== "workspace.sqlite" && file.originalSize > 100_000)
      )
        throw new Error("The unpacked backup is too large.");
      return true;
    },
  });
  if (
    !files["manifest.json"] ||
    !files["workspace.sqlite"] ||
    !files["workspace.json"]
  )
    throw new Error("This is not a complete Nexspace backup.");
  const manifest = JSON.parse(
    strFromU8(files["manifest.json"]),
  ) as BackupManifest;
  if (manifest?.application !== "nexspace")
    throw new Error("This is not a Nexspace backup.");
  if (manifest.backupFormatVersion !== 1)
    throw new Error(
      "Unsupported backup format. Update Nexspace before restoring this file.",
    );
  if (
    !Number.isInteger(manifest.databaseSchemaVersion) ||
    manifest.databaseSchemaVersion < 1
  )
    throw new Error("Invalid database version.");
  if (manifest.databaseSchemaVersion > databaseSchemaVersion)
    throw new Error(
      "This backup uses a newer database version. Update Nexspace first.",
    );
  if (
    typeof manifest.createdAt !== "string" ||
    !Number.isFinite(Date.parse(manifest.createdAt)) ||
    typeof manifest.appVersion !== "string" ||
    manifest.appVersion.length > 80 ||
    digest(files["workspace.sqlite"]) !== manifest.databaseSha256
  )
    throw new Error("The backup metadata or database checksum is invalid.");
  const storage = validateBackupStorage(
    JSON.parse(strFromU8(files["workspace.json"])),
  );
  const directory = mkdtempSync(join(tmpdir(), "nexspace-restore-"));
  const databasePath = join(directory, "workspace.sqlite");
  let db: DatabaseSync | undefined;
  try {
    writeFileSync(databasePath, files["workspace.sqlite"], { flag: "wx" });
    db = new DatabaseSync(databasePath, { allowExtension: false });
    db.exec("PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON;");
    if (version(db) !== manifest.databaseSchemaVersion)
      throw new Error("The database version does not match its manifest.");
    validDatabase(db);
    migrateDatabase(db);
    validDatabase(db);
    // Validate the migrated rows against Nexspace's own schema before offering restore.
    db.close();
    db = undefined;
    const verification = new DatabaseSync(":memory:");
    try {
      verification.exec("PRAGMA foreign_keys=ON");
      migrateDatabase(verification);
      restoreWorkspaceData(verification, { databasePath });
    } finally {
      verification.close();
    }
    db = new DatabaseSync(databasePath, {
      readOnly: true,
      allowExtension: false,
    });
    const counts = Object.fromEntries(
      Object.entries({
        projects: "Project",
        milestones: "ProjectMilestone",
        tasks: "ProjectTask",
        notes: "ProjectNotes",
        canvases: "ProjectCanvas",
      }).map(([key, table]) => [
        key,
        Number(
          db!.prepare(`SELECT count(*) AS count FROM "${table}"`).get()!.count,
        ),
      ]),
    ) as BackupPreview["counts"];
    return {
      directory,
      databasePath,
      storage,
      preview: {
        id: randomUUID(),
        fileName,
        manifest,
        counts,
        migrated: manifest.databaseSchemaVersion < databaseSchemaVersion,
      },
    };
  } catch (error) {
    db?.close();
    db = undefined;
    cleanupBackup({ directory, databasePath });
    throw error;
  } finally {
    db?.close();
  }
}
/** Copy only data into the trusted schema, in one atomic transaction. No source triggers are installed. */
export function restoreWorkspaceData(
  db: DatabaseSync,
  prepared: Pick<PreparedBackup, "databasePath">,
): void {
  const source = new DatabaseSync(prepared.databasePath, {
    readOnly: true,
    allowExtension: false,
  });
  let tableColumns: string[][];
  try {
    validDatabase(source);
    if (version(source) !== databaseSchemaVersion)
      throw new Error("The prepared database version is invalid.");
    tableColumns = tables.map((table) => {
      const expected = columns(db, table);
      if (
        !expected.length ||
        JSON.stringify(expected) !== JSON.stringify(columns(source, table))
      )
        throw new Error(`Incompatible table: ${table}.`);
      return expected;
    });
  } finally {
    source.close();
  }
  db.prepare("ATTACH DATABASE ? AS backup_restore").run(prepared.databasePath);
  try {
    db.exec("BEGIN IMMEDIATE; PRAGMA defer_foreign_keys=ON;");
    try {
      for (const table of [...tables].reverse())
        db.exec(`DELETE FROM main."${table}"`);
      tables.forEach((table, index) => {
        const names = tableColumns[index].map((name) => `"${name}"`).join(",");
        db.exec(
          `INSERT INTO main."${table}" (${names}) SELECT ${names} FROM backup_restore."${table}"`,
        );
      });
      if (db.prepare("PRAGMA main.foreign_key_check").all().length)
        throw new Error("Restored data has invalid relationships.");
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  } finally {
    db.exec("DETACH DATABASE backup_restore");
  }
}
