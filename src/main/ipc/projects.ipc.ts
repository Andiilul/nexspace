import { createNote, updateNote } from "../services/note.service";
import { BrowserWindow, dialog, ipcMain } from "electron";
import { writeFile } from "node:fs/promises";
import { canvasImageBytes } from "../services/canvas-export.service";
import type { CanvasImageExport } from "../../shared/types/canvas";
import { registerCrudIpc } from "./crud.ipc";
import {
  getCanvas,
  saveCanvasBackground,
  saveCanvas,
  saveCanvasViewport,
} from "../services/canvas.service";
import type { SaveCanvasInput } from "../../shared/types/canvas";
import {
  getProjects,
  getProjectDetails,
  saveProjects,
  setTaskStatus,
} from "../services/service";
import type {
  FetchProjectsParams,
  SaveProjectInput,
  ProjectTask,
} from "../../shared/types/project";

const statuses = [
  "planning",
  "in_progress",
  "completed",
  "approved",
  "archived",
];
function id(value: unknown): asserts value is string {
  if (typeof value !== "string" || !value.trim())
    throw new Error("ID tidak valid.");
}

export function registerProjectsIpc(): void {
  ipcMain.handle(
    "projects:canvas-export",
    async (event, input: CanvasImageExport) => {
      const bytes = canvasImageBytes(input);
      const owner = BrowserWindow.fromWebContents(event.sender);
      if (!owner) throw new Error("Canvas window is unavailable.");
      const name =
        input.name
          .replace(/[<>:"/\\|?*\x00-\x1f]/g, "-")
          .replace(/[. ]+$/, "")
          .slice(0, 100) || "canvas";
      const result = await dialog.showSaveDialog(owner, {
        title: "Export canvas",
        defaultPath: `${name}.${input.format}`,
        filters: [
          { name: input.format.toUpperCase(), extensions: [input.format] },
        ],
      });
      if (result.canceled || !result.filePath) return false;
      await writeFile(result.filePath, bytes);
      return true;
    },
  );
  registerCrudIpc();
  ipcMain.handle("notes:update", (_event, projectID, noteID, input) =>
    updateNote(projectID, noteID, input),
  );
  ipcMain.handle("notes:create", (_event, input) => createNote(input));
  ipcMain.handle("projects:canvas-get", (_event, projectID) =>
    getCanvas(projectID),
  );
  ipcMain.handle(
    "projects:canvas-background",
    (_event, projectID, canvasID, background) =>
      saveCanvasBackground(projectID, canvasID, background),
  );
  ipcMain.handle(
    "projects:canvas-viewport",
    (_event, projectID, canvasID, viewport) =>
      saveCanvasViewport(projectID, canvasID, viewport),
  );
  ipcMain.handle("projects:canvas-save", (_event, input: SaveCanvasInput) =>
    saveCanvas(input),
  );
  ipcMain.handle(
    "projects:list",
    (_event, params: FetchProjectsParams = {}) => {
      if (
        !params ||
        typeof params !== "object" ||
        (params.search !== undefined && typeof params.search !== "string") ||
        (params.status !== undefined && !statuses.includes(params.status))
      )
        throw new Error("Filter tidak valid.");
      return getProjects(params);
    },
  );
  ipcMain.handle("projects:details", (_event, projectID: string) => {
    id(projectID);
    return getProjectDetails(projectID);
  });
  ipcMain.handle("projects:save", (_event, projects: SaveProjectInput[]) => {
    if (!Array.isArray(projects)) throw new Error("Data project tidak valid.");
    for (const project of projects) {
      if (!project || typeof project !== "object")
        throw new Error("Data project tidak valid.");
      id(project.projectID);
      if (
        typeof project.name !== "string" ||
        !project.name.trim() ||
        project.name.length > 80 ||
        typeof project.description !== "string" ||
        !statuses.includes(project.status)
      )
        throw new Error("Data project tidak valid.");
    }
    return saveProjects(projects);
  });
  ipcMain.handle(
    "projects:task-status",
    (
      _event,
      projectID: string,
      taskID: string,
      status: ProjectTask["status"],
    ) => {
      id(projectID);
      id(taskID);
      if (!["backlog", "todo", "doing", "done"].includes(status))
        throw new Error("Status task tidak valid.");
      return setTaskStatus(projectID, taskID, status);
    },
  );
}
