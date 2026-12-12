import { ipcMain, type WebContents } from "electron";
import { randomUUID } from "node:crypto";
import { stat } from "node:fs/promises";
import type { TerminalShell } from "../../shared/types/terminal";
import type { IPty } from "node-pty";
import {
  directoryRoot,
  resolveDirectoryEntry,
} from "../services/directory.service";

const sessions = new Map<
  string,
  { owner: number; slot: string; process: IPty }
>();
const watched = new WeakSet<WebContents>();
const starts = new Map<string, symbol>();

function size(cols: number, rows: number) {
  if (
    !Number.isInteger(cols) ||
    !Number.isInteger(rows) ||
    cols < 2 ||
    cols > 500 ||
    rows < 1 ||
    rows > 300
  ) {
    throw new Error("Ukuran terminal tidak valid.");
  }
}

function owned(sender: WebContents, sessionID: string) {
  const session = sessions.get(sessionID);
  if (!session || session.owner !== sender.id)
    throw new Error("Sesi terminal tidak tersedia.");
  return session;
}

function closeOwned(owner: number) {
  for (const [id, session] of sessions) {
    if (session.owner === owner) {
      sessions.delete(id);
      try {
        session.process.kill();
      } catch {
        /* Process may have already exited. */
      }
    }
  }
}

export function closeAllTerminals() {
  starts.clear();
  for (const session of [...sessions.values()]) closeOwned(session.owner);
}

export function registerTerminalIpc() {
  ipcMain.handle(
    "terminal:start",
    async (
      event,
      projectID: string,
      cols: number,
      rows: number,
      shell: TerminalShell = "powershell",
      tabID = "default",
    ) => {
      size(cols, rows);
      if (!["powershell", "cmd"].includes(shell))
        throw new Error("Shell tidak valid.");
      if (typeof tabID !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(tabID))
        throw new Error("Tab terminal tidak valid.");
      const slot = `${event.sender.id}:${tabID}`;
      const request = Symbol();
      starts.set(slot, request);
      const sender = event.sender;
      const owner = sender.id;
      if (!watched.has(sender)) {
        watched.add(sender);
        sender.once("destroyed", () => {
          for (const key of starts.keys())
            if (key.startsWith(`${owner}:`)) starts.delete(key);
          closeOwned(owner);
        });
        sender.on(
          "did-start-navigation",
          (_event, _url, isInPlace, isMainFrame) => {
            if (isMainFrame && !isInPlace) {
              for (const key of starts.keys())
                if (key.startsWith(`${owner}:`)) starts.delete(key);
              closeOwned(owner);
            }
          },
        );
      }
      const root = await directoryRoot(projectID);
      if (!root) throw new Error("Hubungkan folder project terlebih dahulu.");
      const cwd = await resolveDirectoryEntry(root, "");
      if (!(await stat(cwd)).isDirectory())
        throw new Error("Folder project tidak tersedia.");
      const pty = await import("node-pty");
      if (sender.isDestroyed()) throw new Error("Window sudah ditutup.");
      if (starts.get(slot) !== request)
        throw new Error("Terminal start dibatalkan.");
      for (const [id, session] of sessions) {
        if (session.slot === slot) {
          sessions.delete(id);
          try {
            session.process.kill();
          } catch {}
        }
      }
      if (
        [...sessions.values()].filter((session) => session.owner === owner)
          .length >= 12
      )
        throw new Error("Maksimal 12 tab terminal.");
      const sessionID = randomUUID();
      const processPty = pty.spawn(
        process.platform === "win32"
          ? shell === "cmd"
            ? "cmd.exe"
            : "powershell.exe"
          : process.env.SHELL || "/bin/sh",
        process.platform === "win32"
          ? shell === "cmd"
            ? ["/Q"]
            : ["-NoLogo"]
          : [],
        {
          name: "xterm-256color",
          cwd,
          cols,
          rows,
          env: process.env as Record<string, string>,
        },
      );
      sessions.set(sessionID, { owner: sender.id, slot, process: processPty });
      if (starts.get(slot) === request) starts.delete(slot);
      processPty.onData((data) => {
        if (!sender.isDestroyed())
          sender.send("terminal:event", { sessionID, tabID, data });
      });
      processPty.onExit(({ exitCode }) => {
        sessions.delete(sessionID);
        if (!sender.isDestroyed())
          sender.send("terminal:event", { sessionID, tabID, exitCode });
      });
      return sessionID;
    },
  );
  ipcMain.handle("terminal:write", (event, sessionID: string, data: string) => {
    if (typeof data !== "string" || data.length > 65536)
      throw new Error("Input terminal tidak valid.");
    owned(event.sender, sessionID).process.write(data);
  });
  ipcMain.handle(
    "terminal:resize",
    (event, sessionID: string, cols: number, rows: number) => {
      size(cols, rows);
      owned(event.sender, sessionID).process.resize(cols, rows);
    },
  );
  ipcMain.handle("terminal:close", (event, sessionID: string) => {
    if (!sessions.has(sessionID)) return;
    const session = owned(event.sender, sessionID);
    sessions.delete(sessionID);
    try {
      session.process.kill();
    } catch {
      /* Process may have already exited. */
    }
  });
}
