import { app, BrowserWindow, dialog, ipcMain } from "electron";
import { mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import { randomUUID } from "node:crypto";
import { getDatabase, getQueryDatabase } from "../db";
import {
  cleanupBackup,
  prepareWorkspaceBackup,
  restoreWorkspaceData,
  validateBackupStorage,
  writeWorkspaceBackup,
  type PreparedBackup,
} from "../services/backup.service";
import type { BackupStorage } from "../../shared/types/backup";
import { closeAllTerminals } from "./terminal.ipc";

export function registerBackupIpc() {
  let busy = false;
  const pending = new Map<number, PreparedBackup>();
  const watched = new Set<number>();
  const filters = [
    { name: "Nexspace backup", extensions: ["nexspace-backup"] },
  ];
  function discard(senderID: number) {
    const item = pending.get(senderID);
    if (item) {
      pending.delete(senderID);
      try {
        cleanupBackup(item);
      } catch (error) {
        console.warn("[backup:cleanup]", error);
      }
    }
  }
  async function exclusive<T>(action: () => Promise<T>) {
    if (busy) throw new Error("Another backup operation is in progress.");
    busy = true;
    try {
      return await action();
    } finally {
      busy = false;
    }
  }
  ipcMain.handle("backup:export", (event, rawStorage: BackupStorage) =>
    exclusive(async () => {
      const storage = validateBackupStorage(rawStorage);
      const owner = BrowserWindow.fromWebContents(event.sender);
      if (!owner) throw new Error("Settings window is unavailable.");
      const selected = await dialog.showSaveDialog(owner, {
        title: "Export workspace backup",
        defaultPath: `nexspace-${new Date().toISOString().slice(0, 10)}.nexspace-backup`,
        filters,
      });
      if (selected.canceled || !selected.filePath) return null;
      const path = selected.filePath;
      await getQueryDatabase()
        .connection()
        .execute(async () => {
          await writeWorkspaceBackup(
            getDatabase(),
            path,
            storage,
            app.getVersion(),
          );
        });
      return path;
    }),
  );
  ipcMain.handle("backup:inspect", (event) =>
    exclusive(async () => {
      const owner = BrowserWindow.fromWebContents(event.sender);
      if (!owner) throw new Error("Settings window is unavailable.");
      discard(event.sender.id);
      const selected = await dialog.showOpenDialog(owner, {
        title: "Choose a Nexspace backup",
        filters,
        properties: ["openFile"],
      });
      if (selected.canceled || !selected.filePaths[0]) return null;
      const prepared = prepareWorkspaceBackup(
        selected.filePaths[0],
        basename(selected.filePaths[0]),
      );
      const senderID = event.sender.id;
      pending.set(senderID, prepared);
      if (!watched.has(senderID)) {
        watched.add(senderID);
        event.sender.once("destroyed", () => {
          watched.delete(senderID);
          discard(senderID);
        });
      }
      return prepared.preview;
    }),
  );
  ipcMain.handle("backup:discard", (event, id: string) => {
    if (!busy && pending.get(event.sender.id)?.preview.id === id)
      discard(event.sender.id);
  });
  ipcMain.handle(
    "backup:restore",
    (event, id: string, rawStorage: BackupStorage) =>
      exclusive(async () => {
        const storage = validateBackupStorage(rawStorage);
        const prepared = pending.get(event.sender.id);
        if (!prepared || prepared.preview.id !== id)
          throw new Error("Select and review the backup again.");
        const directory = join(app.getPath("userData"), "backups");
        mkdirSync(directory, { recursive: true });
        const safetyPath = join(
          directory,
          `before-restore-${new Date().toISOString().replace(/[:.]/g, "-")}-${randomUUID()}.nexspace-backup`,
        );
        await getQueryDatabase()
          .connection()
          .execute(async () => {
            const db = getDatabase();
            await writeWorkspaceBackup(
              db,
              safetyPath,
              storage,
              app.getVersion(),
            );
            restoreWorkspaceData(db, prepared);
          });
        closeAllTerminals();
        const restoredStorage = prepared.storage;
        discard(event.sender.id);
        return { safetyPath, storage: restoredStorage };
      }),
  );
  app.on("will-quit", () => {
    for (const id of pending.keys()) discard(id);
  });
}
