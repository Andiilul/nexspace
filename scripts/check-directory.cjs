const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const { loadTs } = require("./query-test-helpers.cjs");

async function main() {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "nexspace-directory-"));
  const root = path.join(temp, "project with spaces");
  await fs.mkdir(path.join(root, "src"), { recursive: true });
  await fs.writeFile(path.join(root, "README.md"), "example");
  await fs.writeFile(path.join(root, "src", "app.ts"), "export {}");
  await fs.mkdir(path.join(temp, "outside"));
  let localdir = root;
  const service = loadTs(
    "src/main/services/directory.service.ts",
    {
      readdir: fs.readdir,
      realpath: fs.realpath,
      stat: fs.stat,
      isAbsolute: path.isAbsolute,
      relative: path.relative,
      resolve: path.resolve,
      sep: path.sep,
      getProjectById: async (id) => (id === "project" ? { localdir } : null),
      assertID: (id) => {
        if (typeof id !== "string" || !id.trim()) throw new Error("Invalid ID");
      },
    },
    ["listDirectory", "resolveDirectoryEntry"],
  );
  try {
    const listing = await service.listDirectory("project");
    assert.equal(listing.status, "ready");
    assert.deepEqual(
      listing.entries.map((item) => item.name),
      ["src", "README.md"],
    );
    assert.equal(listing.entries[0].kind, "directory");
    const child = await service.listDirectory("project", "src");
    assert.equal(child.relativePath, "src");
    assert.equal(child.entries[0].relativePath, "src/app.ts");
    assert.equal(
      await service.resolveDirectoryEntry(root, "README.md"),
      await fs.realpath(path.join(root, "README.md")),
    );
    await assert.rejects(
      () => service.listDirectory("project", "../outside"),
      /root project/,
    );
    await assert.rejects(
      () => service.listDirectory("project", temp),
      /Path tidak valid/,
    );
    await assert.rejects(
      () => service.listDirectory("project", "\0"),
      /Path tidak valid/,
    );
    await assert.rejects(
      () => service.listDirectory("unknown"),
      /Project tidak ditemukan/,
    );
    await assert.rejects(() => service.listDirectory("project", "src/deleted"));
    try {
      await fs.symlink(
        path.join(temp, "outside"),
        path.join(root, "external"),
        process.platform === "win32" ? "junction" : "dir",
      );
      await assert.rejects(
        () => service.resolveDirectoryEntry(root, "external"),
        /root project/,
      );
      assert.equal(
        (await service.listDirectory("project")).entries.find(
          (item) => item.name === "external",
        ).kind,
        "symlink",
      );
    } catch (error) {
      if (!["EPERM", "EACCES"].includes(error.code)) throw error;
      console.log(
        "Skipped physical symlink check: environment does not permit creating links.",
      );
    }
    const handlers = new Map();
    const launched = [];
    let canceled = false;
    const ipc = loadTs(
      "src/main/ipc/directory.ipc.ts",
      {
        BrowserWindow: { fromWebContents: () => ({}) },
        dialog: {
          showOpenDialog: async () => ({ canceled, filePaths: [root] }),
        },
        ipcMain: { handle: (name, handler) => handlers.set(name, handler) },
        shell: {
          openPath: async (value) => {
            launched.push(value);
            return "";
          },
          openExternal: async (value) => launched.push(value),
          showItemInFolder: (value) => launched.push(value),
        },
        spawn: () => {
          throw new Error("Test must not launch real processes");
        },
        stat: fs.stat,
        directoryRoot: async () => localdir,
        listDirectory: service.listDirectory,
        resolveDirectoryEntry: service.resolveDirectoryEntry,
        updateProject: async (id, patch) => {
          assert.equal(id, "project");
          localdir = patch.localdir;
        },
      },
      ["registerDirectoryIpc"],
    );
    ipc.registerDirectoryIpc();
    const event = { sender: {} };
    assert.equal(
      await handlers.get("directory:choose")(event, "project"),
      root,
    );
    canceled = true;
    assert.equal(
      await handlers.get("directory:choose")(event, "project"),
      null,
    );
    await handlers.get("directory:launch")(event, "project", "explorer");
    assert.equal(launched.pop(), await fs.realpath(root));
    await handlers.get("directory:launch")(event, "project", "vscode");
    assert.ok(launched.pop().startsWith("vscode://file/"));
    await assert.rejects(
      () => handlers.get("directory:launch")(event, "project", "invalid"),
      /Action tidak valid/,
    );
    await handlers.get("directory:reveal")(event, "project", "README.md");
    assert.equal(
      launched.pop(),
      await fs.realpath(path.join(root, "README.md")),
    );
    localdir = null;
    assert.equal((await service.listDirectory("project")).status, "unlinked");
    localdir = path.join(temp, "missing");
    assert.equal((await service.listDirectory("project")).status, "missing");
    localdir = path.join(root, "README.md");
    assert.equal((await service.listDirectory("project")).status, "missing");
    console.log(
      "Directory checks passed: listing, nested paths, missing folders, traversal, picker cancellation and launch routing.",
    );
  } finally {
    // The only recursive cleanup target is the directory created by mkdtemp above.
    assert.equal(path.dirname(path.resolve(temp)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(temp).startsWith("nexspace-directory-"));
    await fs.rm(temp, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
