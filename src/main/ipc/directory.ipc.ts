import { BrowserWindow, dialog, ipcMain, shell } from "electron";
import { stat } from "node:fs/promises";
import {
  directoryRoot,
  listDirectory,
  resolveDirectoryEntry,
} from "../services/directory.service";
import { updateProject } from "../services/project.service";
import type { DirectoryAction } from "../../shared/types/directory";

export function registerDirectoryIpc() {
  ipcMain.handle("directory:list", (_event, projectID: string, entry = "") =>
    listDirectory(projectID, entry),
  );
  ipcMain.handle("directory:choose", async (event, projectID: string) => {
    await directoryRoot(projectID);
    const owner = BrowserWindow.fromWebContents(event.sender);
    if (!owner) throw new Error("Window tidak tersedia.");
    const result = await dialog.showOpenDialog(owner, {
      title: "Hubungkan folder project",
      properties: ["openDirectory"],
    });
    if (result.canceled || !result.filePaths[0]) return null;
    const root = result.filePaths[0];
    if (!(await stat(root)).isDirectory())
      throw new Error("Pilih sebuah folder.");
    await updateProject(projectID, { localdir: root });
    return root;
  });
  ipcMain.handle(
    "directory:reveal",
    async (_event, projectID: string, entry: string) => {
      const root = await directoryRoot(projectID);
      if (!root) throw new Error("Folder belum terhubung.");
      shell.showItemInFolder(await resolveDirectoryEntry(root, entry));
    },
  );
  ipcMain.handle(
    "directory:launch",
    async (_event, projectID: string, action: DirectoryAction) => {
      if (!["vscode", "explorer"].includes(action))
        throw new Error("Action tidak valid.");
      const root = await directoryRoot(projectID);
      if (!root) throw new Error("Folder belum terhubung.");
      const cwd = await resolveDirectoryEntry(root, "");
      if (!(await stat(cwd)).isDirectory())
        throw new Error("Folder tidak tersedia.");
      if (action === "explorer") {
        const error = await shell.openPath(cwd);
        if (error) throw new Error(error);
      } else if (action === "vscode") {
        const url = new URL("vscode://file/");
        url.pathname = "/" + cwd.replaceAll("\\", "/");
        await shell.openExternal(url.href);
      }
    },
  );
}
