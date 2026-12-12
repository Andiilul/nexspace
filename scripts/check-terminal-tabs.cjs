const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { stripTypeScriptTypes } = require("node:module");
const { EventEmitter } = require("node:events");
const { randomUUID } = require("node:crypto");
const path = require("node:path");

async function main() {
  const handlers = new Map();
  const processes = [];
  const mockPty = {
    spawn(file, args, options) {
      const child = {
        file,
        args,
        options,
        killed: false,
        data: "",
        onData(callback) {
          this.output = callback;
        },
        onExit(callback) {
          this.exit = callback;
        },
        kill() {
          this.killed = true;
          this.exit?.({ exitCode: 0 });
        },
        write(data) {
          this.data += data;
        },
        resize(cols, rows) {
          this.cols = cols;
          this.rows = rows;
        },
      };
      processes.push(child);
      return child;
    },
  };
  const sender = Object.assign(new EventEmitter(), {
    id: 1,
    isDestroyed: () => false,
    send: () => {},
  });
  const event = { sender };
  const source = stripTypeScriptTypes(
    readFileSync(
      path.join(__dirname, "../src/main/ipc/terminal.ipc.ts"),
      "utf8",
    ),
  )
    .replace(/^import[\s\S]*?from ['"][^'"]+['"];?\s*$/gm, "")
    .replace(/export /g, "")
    .replace("await import('node-pty')", "mockPty");
  const { registerTerminalIpc, closeAllTerminals } = new Function(
    "ipcMain",
    "randomUUID",
    "stat",
    "directoryRoot",
    "resolveDirectoryEntry",
    "mockPty",
    source + "\nreturn { registerTerminalIpc, closeAllTerminals };",
  )(
    { handle: (name, callback) => handlers.set(name, callback) },
    randomUUID,
    async () => ({ isDirectory: () => true }),
    async () => "/root",
    async () => "/root",
    mockPty,
  );
  registerTerminalIpc();
  const start = (...args) =>
    handlers.get("terminal:start")(event, "project", 80, 24, ...args);
  const [first, second] = await Promise.all([
    start("powershell", "tab-1"),
    start("cmd", "tab-2"),
  ]);
  assert.notEqual(first, second);
  assert.ok(processes.every((child) => !child.killed));
  if (process.platform === "win32")
    assert.deepEqual(
      processes.map((child) => child.file),
      ["powershell.exe", "cmd.exe"],
    );
  await handlers.get("terminal:write")(event, first, "hello");
  await handlers.get("terminal:resize")(event, second, 120, 32);
  assert.equal(processes[0].data, "hello");
  assert.equal(processes[1].cols, 120);
  assert.throws(
    () => handlers.get("terminal:write")({ sender: { id: 2 } }, first, "no"),
    /Sesi terminal/,
  );
  await assert.rejects(() => start("invalid", "tab-3"), /Shell tidak valid/);
  await assert.rejects(
    () => handlers.get("terminal:start")(event, "project", 0, 24),
    /Ukuran terminal/,
  );
  const restarted = await start("powershell", "tab-1");
  assert.ok(processes[0].killed);
  assert.ok(!processes[1].killed);
  await handlers.get("terminal:close")(event, restarted);
  assert.ok(processes[2].killed);
  assert.ok(!processes[1].killed);
  sender.emit("destroyed");
  assert.ok(processes[1].killed);
  closeAllTerminals();
  console.log(
    "Terminal tab checks passed: concurrent shells, input, resize, ownership, isolated restart/close and window cleanup.",
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
