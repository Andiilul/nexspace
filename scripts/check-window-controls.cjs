const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { loadTs } = require("./query-test-helpers.cjs");
const { bindWindowControls } = loadTs(
  "src/main/ipc/window-controls.ipc.ts",
  {},
  ["bindWindowControls"],
);
class FakeWindow extends EventEmitter {
  constructor() {
    super();
    this.full = false;
    this.max = false;
    this.min = false;
    this.transition = false;
    this.calls = [];
    this.webContents = new EventEmitter();
    this.webContents.isDestroyed = () => false;
    this.webContents.send = (channel, value) => {
      this.lastSent = value;
      this.calls.push(channel);
    };
  }
  isDestroyed() {
    return false;
  }
  isFullScreen() {
    return this.full;
  }
  isMaximized() {
    return this.max;
  }
  setFullScreen(value) {
    assert.equal(this.transition, false);
    this.transition = true;
    setImmediate(() => {
      this.full = value;
      this.transition = false;
      this.emit(value ? "enter-full-screen" : "leave-full-screen");
    });
  }
  maximize() {
    assert.equal(this.full, false);
    assert.equal(this.transition, false);
    this.max = true;
    this.emit("maximize");
  }
  unmaximize() {
    assert.equal(this.full, false);
    this.max = false;
    this.emit("unmaximize");
  }
  minimize() {
    assert.equal(this.full, false);
    assert.equal(this.transition, false);
    this.min = true;
  }
}
(async () => {
  const win = new FakeWindow();
  const controls = bindWindowControls(win);
  await controls.toggleFullscreen();
  assert.equal(win.lastSent, true);
  await Promise.all([controls.maximize(), controls.maximize()]);
  assert.equal(win.full, false);
  assert.equal(win.max, true);
  assert.equal(win.lastSent, false);
  await controls.toggleFullscreen();
  await controls.minimize();
  assert.equal(win.min, true);
  assert.equal(win.full, false);
  assert.equal(win.lastSent, false);
  win.min = false;
  win.emit("restore");
  assert.equal(win.lastSent, false);
  await Promise.all([
    controls.toggleFullscreen(),
    controls.toggleFullscreen(),
    controls.maximize(),
  ]);
  assert.equal(win.full, false);
  assert.equal(win.lastSent, false);
  win.webContents.emit("enter-html-full-screen");
  let prevented = false;
  win.webContents.emit(
    "before-input-event",
    {
      preventDefault: () => {
        prevented = true;
      },
    },
    { key: "F11", type: "keyDown", isAutoRepeat: false },
  );
  assert.equal(prevented, true);
  assert.equal(win.full, false);
  assert.equal(win.calls.at(-1), "window:exit-element-fullscreen");
  win.webContents.emit("leave-html-full-screen");
  console.log(
    "Window controls passed: fullscreen, double maximize/restore, minimize, restored state and rapid queued transitions.",
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
