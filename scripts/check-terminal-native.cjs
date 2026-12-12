const assert = require("node:assert/strict");
const { spawn } = require("node-pty");
const cmd = process.argv.includes("--cmd");
const shell = spawn(
  process.platform === "win32"
    ? cmd
      ? "cmd.exe"
      : "powershell.exe"
    : "/bin/sh",
  process.platform === "win32"
    ? cmd
      ? ["/Q"]
      : ["-NoLogo", "-NoProfile"]
    : [],
  {
    name: "xterm-256color",
    cols: 80,
    rows: 24,
    cwd: process.cwd(),
    env: process.env,
  },
);
let output = "";
let sent = false;
const timer = setTimeout(() => {
  shell.kill();
  console.error("Terminal timed out:", output);
  process.exitCode = 1;
}, 12000);
shell.onData((data) => {
  output += data;
  if (!sent && output.length) {
    sent = true;
    shell.resize(100, 30);
    shell.write(
      cmd
        ? "echo NEXSPACE_PTY_OK & cd & exit\r"
        : process.platform === "win32"
          ? "Write-Output ('NEXSPACE_' + 'PTY_OK'); (Get-Location).Path; exit\r"
          : "printf 'NEXSPACE_PTY_OK\\n'; pwd; exit\n",
    );
  }
});
shell.onExit(({ exitCode }) => {
  clearTimeout(timer);
  try {
    assert.equal(exitCode, 0);
    assert.ok(output.includes("NEXSPACE_PTY_OK"));
    const plain = output.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "");
    assert.ok(plain.toLowerCase().includes(process.cwd().toLowerCase()));
    console.log(
      "Native terminal passed:",
      cmd ? "CMD" : "PowerShell",
      "input/output, cwd, resize and exit under",
      process.versions.electron ? "Electron" : "Node",
    );
    // node-pty's Windows console helper can keep an otherwise finished test alive.
    process.exit(0);
  } catch (error) {
    console.error(error, output);
    process.exit(1);
  }
});
