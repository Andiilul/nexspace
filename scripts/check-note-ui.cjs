const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const assert = require("node:assert/strict");
const { loadTs } = require("./query-test-helpers.cjs");
app.commandLine.appendSwitch("disable-gpu");
const { bindCloseGuard, registerCloseGuardIpc } = loadTs(
  "src/main/ipc/close-guard.ipc.ts",
  { app, BrowserWindow, ipcMain },
  ["bindCloseGuard", "registerCloseGuardIpc"],
);
const notes = [];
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
  return window.webContents.executeJavaScript(code, true);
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
async function fillNote(title, text) {
  await waitFor('!!document.querySelector(".tiptap")');
  await new Promise((resolve) => setTimeout(resolve, 180));
  await evaluate(
    `(() => { const input = document.querySelector('[aria-label="Note title"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, ${JSON.stringify(title)}); input.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.tiptap').focus(); })()`,
  );
  await window.webContents.insertText(text);
}
app.whenReady().then(async () => {
  try {
    ipcMain.handle('git:status', () => ({ state: 'unlinked', root: null, branch: null, head: null, upstream: null, ahead: 0, behind: 0, files: [], remotes: [], commits: [] }));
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
      canvases: [],
    }));
    ipcMain.handle("notes:update", (_event, projectID, noteID, input) => {
      const note = notes.find(
        (item) => item.projectID === projectID && item.noteID === noteID,
      );
      if (!note) throw new Error("Note not found");
      Object.assign(note, input, { updatedAt: new Date().toISOString() });
      return note;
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
      },
    });
    window.webContents.on("console-message", (details) => {
      if (details.level === "error") errors.push(details.message);
    });
    bindCloseGuard(window);
    await window.loadFile(
      path.resolve(__dirname, "../out/renderer/index.html"),
      { hash: "/projects/note-test/progress-notes" },
    );
    await waitFor(
      `Array.from(document.querySelectorAll('button')).some(e => e.textContent.trim() === '+ Create note')`,
    );
    await clickText("+ Create note");
    await fillNote("Manual note", "Remember the next step.");
    await evaluate(`document.querySelector('[aria-label="Bold"]').click()`);
    await window.webContents.insertText(" Important.");
    await clickText("Save note");
    await waitFor(
      '!document.querySelector("[role=dialog]") && document.body.textContent.includes("Manual note")',
    );
    assert.equal(notes.length, 1);
    assert.ok(notes[0].content.includes("Remember the next step."));
    assert.ok(notes[0].content.includes('"bold"'));
    const createdAt = notes[0].createdAt;
    await clickText("Edit");
    await waitFor(
      `!!document.querySelector('.tiptap') && document.querySelector('[aria-label="Note title"]')?.value === 'Manual note'`,
    );
    assert.ok(
      (await evaluate(`document.querySelector('.tiptap').innerText`)).includes(
        "Remember the next step.",
      ),
    );
    await clickText("Cancel");
    await waitFor('!document.querySelector("[role=dialog]")');
    assert.equal(notes[0].title, "Manual note");
    await clickText("Edit");
    await fillNote("Updated note", " Edited.");
    await clickText("Save changes");
    await waitFor(
      '!document.querySelector("[role=dialog]") && document.body.textContent.includes("Updated note")',
    );
    assert.equal(notes.length, 1);
    assert.equal(notes[0].title, "Updated note");
    assert.equal(notes[0].createdAt, createdAt);
    assert.ok(notes[0].content.includes("Edited."));

    await evaluate(
      `document.querySelector('a[href="#/projects/note-test/overview"]').click()`,
    );
    await waitFor('location.hash.endsWith("/overview")');
    assert.equal(
      await evaluate('!!document.querySelector("[role=dialog]")'),
      false,
    );
    await evaluate(`document.querySelector('a[href="#/projects"]').click()`);
    await waitFor('!!document.querySelector("[role=dialog]")');
    assert.ok(
      (await evaluate("document.body.textContent")).includes(
        "Write a note for your next session?",
      ),
    );
    await clickText("Stay in project");
    await waitFor('!document.querySelector("[role=dialog]")');
    assert.ok((await evaluate("location.hash")).endsWith("/overview"));
    await evaluate(`document.querySelector('a[href="#/projects"]').click()`);
    await fillNote("Next session", "Continue tomorrow.");
    await clickText("Save & continue");
    await waitFor('location.hash === "#/projects"');
    assert.equal(notes.length, 2);
    await evaluate("history.back()");
    await waitFor(
      'location.hash.includes("note-test") && !document.querySelector("[role=dialog]")',
    );
    await new Promise((resolve) => setTimeout(resolve, 100));
    window.close();
    await waitFor('!!document.querySelector("[role=dialog]")');
    await clickText("Stay in project");
    await waitFor('!document.querySelector("[role=dialog]")');
    assert.equal(window.isDestroyed(), false);
    window.close();
    await waitFor('!!document.querySelector("[role=dialog]")');
    const closed = new Promise((resolve) => window.once("closed", resolve));
    await clickText("Skip & continue");
    await closed;
    assert.equal(window.isDestroyed(), true);
    assert.deepEqual(errors, []);
    console.log(
      "Note UI passed: rich-text save, internal navigation, stay, save-and-leave, native close cancel and skip.",
    );
    app.exit(0);
  } catch (error) {
    console.error(error);
    if (window && !window.isDestroyed())
      console.error((await evaluate("document.body.innerText")).slice(-2400));
    app.exit(1);
  }
});
