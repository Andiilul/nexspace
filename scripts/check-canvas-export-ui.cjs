const { app, BrowserWindow, ipcMain, nativeImage } = require("electron");
const path = require("node:path");
const assert = require("node:assert/strict");
const { loadTs } = require("./query-test-helpers.cjs");
app.commandLine.appendSwitch("disable-gpu");
const { bindCloseGuard, registerCloseGuardIpc } = loadTs(
  "src/main/ipc/close-guard.ipc.ts",
  { app, BrowserWindow, ipcMain },
  ["bindCloseGuard", "registerCloseGuardIpc"],
);
const { canvasImageBytes } = loadTs(
  "src/main/services/canvas-export.service.ts",
  { nativeImage },
  ["canvasImageBytes"],
);
assert.throws(() =>
  canvasImageBytes({
    format: "svg",
    name: "x",
    dataUrl: "data:image/png;base64,AAAA",
  }),
);
assert.throws(() =>
  canvasImageBytes({
    format: "png",
    name: "x",
    dataUrl: "data:image/png;base64,AAAA",
  }),
);
const notes = [];
const exported = [];
let cancelExport = false;
const initialNodes = JSON.stringify([
  {
    nodeID: "one",
    type: "note",
    x: -500,
    y: -200,
    width: 280,
    height: 200,
    color: null,
    content: JSON.stringify({
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Export note" }] },
      ],
    }),
  },
  {
    nodeID: "two",
    type: "note",
    x: 1600,
    y: 1000,
    width: 280,
    height: 200,
    color: null,
    content: JSON.stringify({ type: "doc", content: [] }),
  },
]);
ipcMain.handle("projects:canvas-export", (_event, input) => {
  exported.push(input);
  const bytes = canvasImageBytes(input);
  assert.ok(bytes.length > 100);
  const img = nativeImage.createFromDataURL(input.dataUrl);
  assert.ok(img.getSize().width >= 2400, "include offscreen nodes");
  return !cancelExport;
});
let viewportWrites = 0;
let canvas = {
  canvasID: "canvas-test",
  projectID: "note-test",
  name: "Test canvas",
  background: "#123456",
  nodes: initialNodes,
  edges: "[]",
  viewport: '{"x":0,"y":0,"zoom":1}',
  schemaVersion: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const project = {
  projectID: "note-test",
  name: "Notes test",
  description: "",
  status: "planning",
  localdir: null,
  github: null,
  figma: null,
  notion: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};
let window;
const errors = [];
async function evaluate(code) {
  try {
    return await window.webContents.executeJavaScript(code, true);
  } catch (error) {
    throw new Error(code + "\n" + error.message);
  }
}
async function waitFor(code) {
  const deadline = Date.now() + 12000;
  while (Date.now() < deadline) {
    if (await evaluate(code)) return;
    await new Promise((resolve) => setTimeout(resolve, 60));
  }
  throw new Error("UI timeout: " + code + "\n" + errors.join("\n"));
}
async function clickText(text) {
  await evaluate(
    `Array.from(document.querySelectorAll('button')).find(e => e.textContent.trim() === ${JSON.stringify(text)}).click()`,
  );
}
app.whenReady().then(async () => {
  try {
    ipcMain.handle("git:status", () => ({
      state: "unlinked",
      root: null,
      branch: null,
      head: null,
      upstream: null,
      ahead: 0,
      behind: 0,
      files: [],
      remotes: [],
      commits: [],
    }));
    ipcMain.handle("github:session", () => ({
      configured: false,
      connected: false,
    }));
    ipcMain.handle("projects:list", () => [project]);
    ipcMain.handle("projects:get", () => project);
    ipcMain.handle("projects:details", () => ({
      project,
      notes: [...notes],
      tasks: [],
      milestones: [],
      canvases: [canvas],
    }));
    ipcMain.handle("projects:canvas-get", () => canvas);
    ipcMain.handle(
      "projects:canvas-background",
      (_event, projectID, canvasID, background) => {
        canvas.background = background;
      },
    );
    ipcMain.handle(
      "projects:canvas-viewport",
      (_event, projectID, canvasID, viewport) => {
        assert.equal(canvasID, canvas.canvasID);
        viewportWrites++;
        canvas = { ...canvas, viewport: JSON.stringify(viewport) };
      },
    );
    ipcMain.handle("projects:canvas-save", (_event, input) => {
      canvas = {
        ...canvas,
        ...input,
        nodes: JSON.stringify(input.nodes),
        edges: JSON.stringify(input.edges),
        viewport: JSON.stringify(input.viewport),
      };
      return canvas;
    });
    ipcMain.handle("notes:create", (_event, input) => {
      const note = {
        ...input,
        noteID: "note-" + notes.length,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      notes.push(note);
      return note;
    });
    ipcMain.handle("window:is-fullscreen", () => false);
    ipcMain.handle("window:zoom-get", () => 100);
    ipcMain.on("window:close", () => window.close());
    registerCloseGuardIpc();
    window = new BrowserWindow({
      show: false,
      width: 1200,
      height: 800,
      webPreferences: {
        preload: path.resolve(__dirname, "../out/preload/index.js"),
        contextIsolation: true,
        sandbox: true,
        offscreen: true,
        backgroundThrottling: false,
        partition: "canvas-leave-" + Date.now(),
      },
    });
    window.webContents.on("console-message", (details) => {
      if (details.level === "error") errors.push(details.message);
    });
    bindCloseGuard(window);
    await window.loadFile(
      path.resolve(__dirname, "../out/renderer/index.html"),
      { hash: "/projects/note-test/planning/canvas" },
    );
    await waitFor(`!!document.querySelector('[aria-label="Zoom in canvas"]')`);

    await waitFor(
      `Array.from(document.querySelectorAll('button')).some(b=>b.textContent.trim()==='Export' && !b.disabled)`,
    );
    async function exportImage(format, background) {
      await clickText("Export");
      await waitFor(`!!document.querySelector('[aria-label="Export format"]')`);
      await evaluate(
        `(()=>{const e=document.querySelector('[aria-label="Export format"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,'${format}');e.dispatchEvent(new Event('change',{bubbles:true}));})()`,
      );
      if (!background)
        await evaluate(
          `document.querySelector('[data-scope="switch"] input').click()`,
        );
      await clickText("Export image");
      await waitFor(`!document.querySelector('[role=dialog]')`);
    }
    await exportImage("png", false);
    assert.ok(exported.at(-1).dataUrl.startsWith("data:image/png;base64,"));
    let image = nativeImage.createFromDataURL(exported.at(-1).dataUrl);
    const bitmap = image.toBitmap();
    const dim = image.getSize();
    function alpha(x, y) {
      return bitmap[(y * dim.width + x) * 4 + 3];
    }
    assert.equal(alpha(100, 100), 255, "first node visible");
    assert.equal(
      alpha(Math.round(dim.width - 160), Math.round(dim.height - 160)),
      255,
      "offscreen node visible",
    );
    assert.equal(image.toBitmap()[3], 0, "PNG corner transparent");
    await exportImage("png", true);
    image = nativeImage.createFromDataURL(exported.at(-1).dataUrl);
    assert.deepEqual([...image.toBitmap().subarray(0, 4)], [86, 52, 18, 255]);
    await exportImage("jpg", false);
    assert.ok(exported.at(-1).dataUrl.startsWith("data:image/jpeg;base64,"));
    image = nativeImage.createFromDataURL(exported.at(-1).dataUrl);
    assert.deepEqual(
      [...image.toBitmap().subarray(0, 4)],
      [255, 255, 255, 255],
    );
    await evaluate(
      `document.querySelector('[aria-label="Enter canvas fullscreen"]').click()`,
    );
    await waitFor(`!!document.fullscreenElement`);
    await clickText("Export");
    await waitFor(`!!document.querySelector('[role=dialog]')`);
    assert.equal(
      await evaluate(
        `document.fullscreenElement.contains(document.querySelector('[role=dialog]'))`,
      ),
      true,
    );
    await clickText("Cancel");
    await evaluate(`document.exitFullscreen()`);
    cancelExport = true;
    await clickText("Export");
    await waitFor(`!!document.querySelector('[aria-label="Export format"]')`);
    const beforeCancel = exported.length;
    await clickText("Export image");
    await waitFor(
      `Array.from(document.querySelectorAll('button')).some(b=>b.textContent.trim()==='Export image' && !b.disabled)`,
    );
    assert.equal(exported.length, beforeCancel + 1);
    assert.equal(
      await evaluate(`!!document.querySelector('[role=dialog]')`),
      true,
    );
    await clickText("Cancel");
    assert.equal(canvas.nodes, initialNodes);
    assert.equal(viewportWrites, 0);
    assert.deepEqual(errors, []);
    console.log(
      "Export UI passed: entire offscreen board, PNG alpha/background, JPG white, no canvas writes.",
    );
    app.exit(0);
  } catch (error) {
    console.error(error);
    app.exit(1);
  }
});
