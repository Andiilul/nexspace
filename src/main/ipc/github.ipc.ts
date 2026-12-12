import { ipcMain, type WebContents } from "electron";
import {
  githubCached,
  githubContributions,
  beginGitHubLogin,
  cancelGitHubLogin,
  disconnectGitHub,
  githubProfile,
  githubRepositories,
  githubSession,
  openGitHubLogin,
  pollGitHubLogin,
} from "../services/github.service";

export function registerGitHubIpc() {
  const watched = new WeakSet<WebContents>();
  ipcMain.handle("github:cached", (_event, page, year) =>
    githubCached(page, year),
  );
  ipcMain.handle("github:session", () => githubSession());
  ipcMain.handle("github:begin-login", async (event) => {
    if (!watched.has(event.sender)) {
      watched.add(event.sender);
      const owner = event.sender.id;
      event.sender.once("destroyed", () => cancelGitHubLogin(owner));
      event.sender.on(
        "did-start-navigation",
        (_event, _url, isInPlace, isMainFrame) => {
          if (isMainFrame && !isInPlace) cancelGitHubLogin(owner);
        },
      );
    }
    return beginGitHubLogin(event.sender.id);
  });
  ipcMain.handle("github:open-login", (event, requestID: string) =>
    openGitHubLogin(event.sender.id, requestID),
  );
  ipcMain.handle("github:poll-login", (event, requestID: string) =>
    pollGitHubLogin(event.sender.id, requestID),
  );
  ipcMain.handle("github:cancel-login", (event) =>
    cancelGitHubLogin(event.sender.id),
  );
  ipcMain.handle("github:disconnect", () => disconnectGitHub());
  ipcMain.handle("github:contributions", (_event, year: number, options) =>
    githubContributions(year, options),
  );
  ipcMain.handle("github:profile", (_event, options) => githubProfile(options));
  ipcMain.handle(
    "github:repositories",
    (_event, page: number | undefined, options) =>
      githubRepositories(page, options),
  );
}
