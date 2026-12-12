import { BrowserWindow, ipcMain } from "electron";

const controls = new WeakMap<
  BrowserWindow,
  ReturnType<typeof bindWindowControls>
>();

/** Serialize native transitions: maximize/minimize must never overlap fullscreen. */
export function bindWindowControls(window: BrowserWindow) {
  let pending = Promise.resolve();
  let elementFullscreen = false;
  window.webContents.on("enter-html-full-screen", () => {
    elementFullscreen = true;
  });
  window.webContents.on("leave-html-full-screen", () => {
    elementFullscreen = false;
  });
  function sync() {
    if (!window.isDestroyed() && !window.webContents.isDestroyed()) {
      window.webContents.send(
        "window:fullscreen-changed",
        window.isFullScreen(),
      );
    }
  }
  async function fullscreen(enabled: boolean) {
    if (window.isDestroyed() || window.isFullScreen() === enabled) return;
    await new Promise<void>((resolve) => {
      const done = () => {
        window.removeListener("enter-full-screen", done);
        window.removeListener("leave-full-screen", done);
        window.removeListener("closed", done);
        resolve();
      };
      if (enabled) window.once("enter-full-screen", done);
      else window.once("leave-full-screen", done);
      window.once("closed", done);
      window.setFullScreen(enabled);
    });
    sync();
  }
  function enqueue(action: () => Promise<void> | void) {
    pending = pending
      .then(async () => {
        if (window.isDestroyed()) return;
        await action();
        sync();
      })
      .catch((error) => console.error("[window:controls]", error));
    return pending;
  }
  const actions = {
    toggleFullscreen: () => enqueue(() => fullscreen(!window.isFullScreen())),
    maximize: () =>
      enqueue(async () => {
        if (window.isFullScreen()) {
          // The restore button leaves fullscreen first, preserving the pre-fullscreen size.
          await fullscreen(false);
          return;
        }
        window.isMaximized() ? window.unmaximize() : window.maximize();
      }),
    minimize: () =>
      enqueue(async () => {
        await fullscreen(false);
        if (!window.isDestroyed()) window.minimize();
      }),
  };
  controls.set(window, actions);
  window.on("enter-full-screen", sync);
  window.on("leave-full-screen", sync);
  window.on("maximize", sync);
  window.on("unmaximize", sync);
  window.on("restore", sync);
  window.on("focus", sync);
  window.on("resize", sync);
  window.webContents.on("did-finish-load", sync);
  window.webContents.on("before-input-event", (event, input) => {
    if (input.key !== "F11") return;
    event.preventDefault();
    if (input.type !== "keyDown" || input.isAutoRepeat) return;
    if (elementFullscreen) {
      window.webContents.send("window:exit-element-fullscreen");
      return;
    }
    void actions.toggleFullscreen();
  });
  return actions;
}

export function registerWindowControlsIpc() {
  ipcMain.handle(
    "window:is-fullscreen",
    (event) =>
      BrowserWindow.fromWebContents(event.sender)?.isFullScreen() ?? false,
  );
  for (const [channel, action] of [
    ["minimize", "minimize"],
    ["maximize", "maximize"],
    ["fullscreen", "toggleFullscreen"],
  ] as const) {
    ipcMain.on(`window:${channel}`, (event) => {
      const window = BrowserWindow.fromWebContents(event.sender);
      if (window) void controls.get(window)?.[action]();
    });
  }
  ipcMain.on("window:close", (event) =>
    BrowserWindow.fromWebContents(event.sender)?.close(),
  );
}
