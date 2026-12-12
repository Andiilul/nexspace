import { ipcMain } from "electron";
import {
  gitStatus,
  gitDiff,
  stageGitFiles,
  unstageGitFiles,
  commitGitFiles,
  connectGitRepository,
} from "../services/git.service";
import type { ConnectGitRepositoryInput } from "../../shared/types/git";

export function registerGitIpc() {
  ipcMain.handle("git:status", (_event, projectID: string) =>
    gitStatus(projectID),
  );
  ipcMain.handle(
    "git:diff",
    (_event, projectID: string, path: string, staged: boolean) =>
      gitDiff(projectID, path, staged),
  );
  ipcMain.handle("git:stage", (_event, projectID: string, path?: string) =>
    stageGitFiles(projectID, path),
  );
  ipcMain.handle("git:unstage", (_event, projectID: string, path?: string) =>
    unstageGitFiles(projectID, path),
  );
  ipcMain.handle("git:commit", (_event, projectID: string, message: string) =>
    commitGitFiles(projectID, message),
  );
  ipcMain.handle(
    "git:connect",
    (_event, projectID: string, input: ConnectGitRepositoryInput) =>
      connectGitRepository(projectID, input),
  );
}
