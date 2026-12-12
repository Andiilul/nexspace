const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { loadTs } = require("./query-test-helpers.cjs");
const ipcMain = new EventEmitter();
let quitCount = 0;
const windows = new Map();
const guard = loadTs(
  "src/main/ipc/close-guard.ipc.ts",
  {
    app: { quit: () => quitCount++ },
    ipcMain,
    BrowserWindow: { fromWebContents: (sender) => windows.get(sender) },
  },
  ["bindCloseGuard", "registerCloseGuardIpc", "requestQuitApproval"],
);
guard.registerCloseGuardIpc();
function makeWindow() {
  const window = new EventEmitter();
  let destroyed = false;
  window.requests = 0;
  window.webContents = { send: () => window.requests++ };
  window.isDestroyed = () => destroyed;
  window.close = () => {
    let prevented = false;
    window.emit("close", {
      preventDefault: () => {
        prevented = true;
      },
    });
    if (!prevented) {
      destroyed = true;
      window.emit("closed");
    }
  };
  windows.set(window.webContents, window);
  guard.bindCloseGuard(window);
  return window;
}
const window = makeWindow();
const event = { sender: window.webContents };
ipcMain.emit("window:guard-active", event, true);
window.close();
window.close();
assert.equal(window.isDestroyed(), false);
assert.equal(window.requests, 1);
ipcMain.emit("window:close-cancel", event);
assert.equal(window.isDestroyed(), false);
assert.equal(guard.requestQuitApproval(), true);
assert.equal(quitCount, 0);
ipcMain.emit("window:close-cancel", event);
window.close();
ipcMain.emit("window:close-confirm", event);
assert.equal(window.isDestroyed(), true);
const quitting = makeWindow();
const quitEvent = { sender: quitting.webContents };
ipcMain.emit("window:guard-active", quitEvent, true);
assert.equal(guard.requestQuitApproval(), true);
ipcMain.emit("window:close-confirm", quitEvent);
assert.equal(quitCount, 1);
assert.equal(guard.requestQuitApproval(), false);
const normal = makeWindow();
normal.close();
assert.equal(normal.isDestroyed(), true);
console.log(
  "Close guard passed: duplicate requests, cancel/stay, confirmed close, quit approval and unguarded windows.",
);
