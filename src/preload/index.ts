import { contextBridge, ipcRenderer } from "electron";
import type { DirectoryApi } from "../shared/types/directory";
import type { ProjectsApi } from "../shared/types/project";
import type { ZoomApi } from "../shared/zoom";

const github: import("../shared/types/github").GitHubApi = {
  cached: (page, year) => ipcRenderer.invoke("github:cached", page, year),
  contributions: (year, options) =>
    ipcRenderer.invoke("github:contributions", year, options),
  session: () => ipcRenderer.invoke("github:session"),
  beginLogin: () => ipcRenderer.invoke("github:begin-login"),
  openLogin: (id) => ipcRenderer.invoke("github:open-login", id),
  pollLogin: (id) => ipcRenderer.invoke("github:poll-login", id),
  cancelLogin: () => ipcRenderer.invoke("github:cancel-login"),
  disconnect: () => ipcRenderer.invoke("github:disconnect"),
  profile: (options) => ipcRenderer.invoke("github:profile", options),
  repositories: (page, options) =>
    ipcRenderer.invoke("github:repositories", page, options),
};

const zoom: ZoomApi = {
  get: () => ipcRenderer.invoke("window:zoom-get"),
  set: (level) => ipcRenderer.invoke("window:zoom-set", level),
  step: (direction) => ipcRenderer.invoke("window:zoom-step", direction),
  onChange: (callback) => {
    const listener = (_event: Electron.IpcRendererEvent, level: number) =>
      callback(level);
    ipcRenderer.on("window:zoom-changed", listener);
    return () => ipcRenderer.removeListener("window:zoom-changed", listener);
  },
};

const terminal: import("../shared/types/terminal").TerminalApi = {
  start: (projectID, cols, rows, shell, tabID) =>
    ipcRenderer.invoke("terminal:start", projectID, cols, rows, shell, tabID),
  write: (id, data) => ipcRenderer.invoke("terminal:write", id, data),
  resize: (id, cols, rows) =>
    ipcRenderer.invoke("terminal:resize", id, cols, rows),
  close: (id) => ipcRenderer.invoke("terminal:close", id),
  onEvent: (callback) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      event: import("../shared/types/terminal").TerminalEvent,
    ) => callback(event);
    ipcRenderer.on("terminal:event", listener);
    return () => ipcRenderer.removeListener("terminal:event", listener);
  },
};

const directory: DirectoryApi = {
  choose: (projectID) => ipcRenderer.invoke("directory:choose", projectID),
  list: (projectID, path) =>
    ipcRenderer.invoke("directory:list", projectID, path),
  reveal: (projectID, path) =>
    ipcRenderer.invoke("directory:reveal", projectID, path),
  launch: (projectID, action) =>
    ipcRenderer.invoke("directory:launch", projectID, action),
};

const projects: ProjectsApi = {
  exportCanvasImage: (input) =>
    ipcRenderer.invoke("projects:canvas-export", input),
  notes: {
    create: (input) => ipcRenderer.invoke("notes:create", input),
    update: (projectID, noteID, input) =>
      ipcRenderer.invoke("notes:update", projectID, noteID, input),
  },
  get: (projectID) => ipcRenderer.invoke("projects:get", projectID),
  create: (input) => ipcRenderer.invoke("projects:create", input),
  update: (projectID, patch) =>
    ipcRenderer.invoke("projects:update", projectID, patch),
  delete: (projectID) => ipcRenderer.invoke("projects:delete", projectID),
  milestones: {
    list: (projectID) => ipcRenderer.invoke("milestones:list", projectID),
    get: (projectID, milestoneID) =>
      ipcRenderer.invoke("milestones:get", projectID, milestoneID),
    create: (input) => ipcRenderer.invoke("milestones:create", input),
    update: (projectID, milestoneID, patch) =>
      ipcRenderer.invoke("milestones:update", projectID, milestoneID, patch),
    delete: (projectID, milestoneID) =>
      ipcRenderer.invoke("milestones:delete", projectID, milestoneID),
  },
  tasks: {
    move: (projectID, taskID, input) =>
      ipcRenderer.invoke("tasks:move", projectID, taskID, input),
    list: (projectID, params) =>
      ipcRenderer.invoke("tasks:list", projectID, params),
    get: (projectID, taskID) =>
      ipcRenderer.invoke("tasks:get", projectID, taskID),
    create: (input) => ipcRenderer.invoke("tasks:create", input),
    update: (projectID, taskID, patch) =>
      ipcRenderer.invoke("tasks:update", projectID, taskID, patch),
    delete: (projectID, taskID) =>
      ipcRenderer.invoke("tasks:delete", projectID, taskID),
  },
  getCanvas: (projectID) =>
    ipcRenderer.invoke("projects:canvas-get", projectID),
  saveCanvasBackground: (projectID, canvasID, background) =>
    ipcRenderer.invoke(
      "projects:canvas-background",
      projectID,
      canvasID,
      background,
    ),
  saveCanvasViewport: (projectID, canvasID, viewport) =>
    ipcRenderer.invoke(
      "projects:canvas-viewport",
      projectID,
      canvasID,
      viewport,
    ),
  saveCanvas: (input) => ipcRenderer.invoke("projects:canvas-save", input),
  list: (params) => ipcRenderer.invoke("projects:list", params),
  details: (projectID) => ipcRenderer.invoke("projects:details", projectID),
  save: (items) => ipcRenderer.invoke("projects:save", items),
  setTaskStatus: (projectID, taskID, status) =>
    ipcRenderer.invoke("projects:task-status", projectID, taskID, status),
};

const git: import("../shared/types/git").GitApi = {
  status: (projectID) => ipcRenderer.invoke("git:status", projectID),
  diff: (projectID, path, staged) =>
    ipcRenderer.invoke("git:diff", projectID, path, staged),
  stage: (projectID, path) => ipcRenderer.invoke("git:stage", projectID, path),
  unstage: (projectID, path) =>
    ipcRenderer.invoke("git:unstage", projectID, path),
  commit: (projectID, message) =>
    ipcRenderer.invoke("git:commit", projectID, message),
  connect: (projectID, input) =>
    ipcRenderer.invoke("git:connect", projectID, input),
};

contextBridge.exposeInMainWorld("nexspace", {
  backup: {
    export: (storage: import("../shared/types/backup").BackupStorage) =>
      ipcRenderer.invoke("backup:export", storage),
    inspect: () => ipcRenderer.invoke("backup:inspect"),
    discard: (id: string) => ipcRenderer.invoke("backup:discard", id),
    restore: (
      id: string,
      storage: import("../shared/types/backup").BackupStorage,
    ) => ipcRenderer.invoke("backup:restore", id, storage),
  } satisfies import("../shared/types/backup").BackupApi,
  platform: process.platform,
  git,
  github,
  projects,
  directory,
  terminal,
  closeGuard: {
    setActive: (active: boolean) =>
      ipcRenderer.send("window:guard-active", active),
    confirm: () => ipcRenderer.send("window:close-confirm"),
    cancel: () => ipcRenderer.send("window:close-cancel"),
    onRequest: (callback: () => void) => {
      const listener = () => callback();
      ipcRenderer.on("window:close-request", listener);
      return () => ipcRenderer.removeListener("window:close-request", listener);
    },
  },
  zoom,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
  },
  openExternal: (url: string): Promise<void> =>
    ipcRenderer.invoke("open-external", url),
  minimize: () => ipcRenderer.send("window:minimize"),
  maximize: () => ipcRenderer.send("window:maximize"),
  close: () => ipcRenderer.send("window:close"),
  fullscreen: () => ipcRenderer.send("window:fullscreen"),
  getFullscreen: (): Promise<boolean> =>
    ipcRenderer.invoke("window:is-fullscreen"),
  onExitElementFullscreen: (callback: () => void) => {
    const listener = () => callback();
    ipcRenderer.on("window:exit-element-fullscreen", listener);
    return () =>
      ipcRenderer.removeListener("window:exit-element-fullscreen", listener);
  },
  onFullscreenChange: (callback: (fullscreen: boolean) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, fullscreen: boolean) =>
      callback(fullscreen);
    ipcRenderer.on("window:fullscreen-changed", listener);
    return () =>
      ipcRenderer.removeListener("window:fullscreen-changed", listener);
  },
});
