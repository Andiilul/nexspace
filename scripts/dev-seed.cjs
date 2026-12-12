const { spawn } = require("node:child_process");
const path = require("node:path");

const root = path.join(__dirname, "..");
const child = spawn(
  process.execPath,
  [path.join(root, "node_modules/electron-vite/bin/electron-vite.js"), "dev"],
  {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, NEXSPACE_SEED: "1" },
  },
);
child.on("error", (error) => {
  console.error(error);
  process.exitCode = 1;
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
