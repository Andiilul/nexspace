import { app, BrowserWindow, ipcMain } from "electron";

type Gate = {
  active: boolean;
  pending: boolean;
  quitting: boolean;
  approved: boolean;
};
const gates = new Map<BrowserWindow, Gate>();

function request(window: BrowserWindow, gate: Gate) {
  if (!gate.pending) {
    gate.pending = true;
    window.webContents.send("window:close-request");
  }
}

export function bindCloseGuard(window: BrowserWindow) {
  const gate: Gate = {
    active: false,
    pending: false,
    quitting: false,
    approved: false,
  };
  gates.set(window, gate);
  window.on("close", (event) => {
    if (gate.active && !gate.approved) {
      event.preventDefault();
      request(window, gate);
    }
  });
  window.once("closed", () => gates.delete(window));
}

export function requestQuitApproval(): boolean {
  for (const [window, gate] of gates) {
    if (!window.isDestroyed() && gate.active && !gate.approved) {
      gate.quitting = true;
      request(window, gate);
      return true;
    }
  }
  return false;
}

export function registerCloseGuardIpc() {
  ipcMain.on("window:guard-active", (event, active: boolean) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    const gate = window && gates.get(window);
    if (gate && typeof active === "boolean") gate.active = active;
  });
  ipcMain.on("window:close-confirm", (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    const gate = window && gates.get(window);
    if (!window || !gate?.pending) return;
    gate.approved = true;
    gate.pending = false;
    if (gate.quitting) app.quit();
    else window.close();
  });
  ipcMain.on("window:close-cancel", (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    const gate = window && gates.get(window);
    if (gate) {
      gate.pending = false;
      gate.quitting = false;
      gate.approved = false;
    }
  });
}
