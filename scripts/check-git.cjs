const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { execFile, execFileSync } = require("node:child_process");
const { loadTs } = require("./query-test-helpers.cjs");

async function main() {
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), "nexspace-git-"));
  const roots = new Map();
  const links = new Map();
  const git = (root, args) =>
    execFileSync("git", ["-C", root, ...args], {
      encoding: "utf8",
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  const api = loadTs(
    "src/main/services/git.service.ts",
    {
      execFile,
      realpath: fs.realpath,
      stat: fs.stat,
      isAbsolute: path.isAbsolute,
      relative: path.relative,
      resolve: path.resolve,
      sep: path.sep,
      directoryRoot: async (id) => {
        if (!roots.has(id)) throw new Error("Project missing");
        return roots.get(id);
      },
      updateProject: async (id, patch) => links.set(id, patch.github),
    },
    [
      "gitStatus",
      "stageGitFiles",
      "unstageGitFiles",
      "commitGitFiles",
      "gitDiff",
      "connectGitRepository",
      "githubRemoteUrl",
      "parseGitStatus",
    ],
  );
  try {
    roots.set("none", null);
    assert.equal((await api.gitStatus("none")).state, "unlinked");
    roots.set("missing", path.join(temporary, "missing"));
    assert.equal((await api.gitStatus("missing")).state, "missing");
    const folder = path.join(temporary, "repo");
    await fs.mkdir(folder);
    roots.set("p", folder);
    await fs.writeFile(path.join(folder, "hello.txt"), "hello\n");
    assert.equal((await api.gitStatus("p")).state, "not-repository");
    await assert.rejects(
      api.connectGitRepository("p", {
        repositoryUrl: "https://github.com/test/example",
      }),
      /Initialize Git/,
    );
    let status = await api.connectGitRepository("p", {
      repositoryUrl: "https://github.com/test/example",
      initialize: true,
    });
    assert.equal(status.state, "ready");
    assert.equal(status.head, null);
    assert.equal(
      status.remotes[0].githubUrl,
      "https://github.com/test/example",
    );
    assert.equal(links.get("p"), "https://github.com/test/example");
    git(folder, ["config", "user.name", "Nexspace Test"]);
    git(folder, ["config", "user.email", "test@example.invalid"]);
    assert.equal(status.files[0].path, "hello.txt");
    status = await api.stageGitFiles("p", "hello.txt");
    assert.equal(status.files[0].staged, true);
    assert.ok((await api.gitDiff("p", "hello.txt", true)).includes("+hello"));
    status = await api.unstageGitFiles("p", "hello.txt");
    assert.equal(status.files[0].staged, false);
    assert.equal(
      await fs.readFile(path.join(folder, "hello.txt"), "utf8"),
      "hello\n",
    );
    await api.stageGitFiles("p");
    status = await api.commitGitFiles("p", "Initial test commit");
    assert.equal(status.files.length, 0);
    assert.equal(status.commits[0].message, "Initial test commit");
    assert.match(status.commits[0].id, /^[0-9a-f]{40}$/);
    await fs.writeFile(path.join(folder, "hello.txt"), "hello\nworld\n");
    assert.ok((await api.gitDiff("p", "hello.txt", false)).includes("+world"));
    await api.stageGitFiles("p", "hello.txt");
    await fs.appendFile(path.join(folder, "hello.txt"), "unstaged\n");
    status = await api.gitStatus("p");
    assert.equal(status.files[0].staged, true);
    assert.equal(status.files[0].unstaged, true);
    await api.unstageGitFiles("p");
    assert.ok(
      (await fs.readFile(path.join(folder, "hello.txt"), "utf8")).includes(
        "unstaged",
      ),
    );
    await fs.writeFile(path.join(folder, "literal[1].txt"), "literal\n");
    await fs.writeFile(path.join(folder, "literal1.txt"), "other\n");
    status = await api.stageGitFiles("p", "literal[1].txt");
    assert.equal(
      status.files.find((f) => f.path === "literal1.txt").staged,
      false,
    );
    await assert.rejects(
      api.stageGitFiles("p", "../outside"),
      /Invalid file path/,
    );
    await assert.rejects(api.stageGitFiles("p", "not-present"), /file list/);
    await api.unstageGitFiles("p");
    git(folder, ["mv", "hello.txt", "renamed file.txt"]);
    status = await api.gitStatus("p");
    const rename = status.files.find((f) => f.path === "renamed file.txt");
    assert.equal(rename.oldPath, "hello.txt");
    await api.unstageGitFiles("p", "renamed file.txt");
    assert.ok(
      (
        await fs.readFile(path.join(folder, "renamed file.txt"), "utf8")
      ).includes("unstaged"),
    );
    await api.stageGitFiles("p");
    status = await api.commitGitFiles("p", "Second commit");
    assert.equal(status.commits[1].message, "Initial test commit");
    assert.match(status.commits[1].id, /^[0-9a-f]{40}$/);
    const parsed = api.parseGitStatus(
      "## main...origin/main [ahead 2, behind 1]\0UU conflict.txt\0",
    );
    assert.equal(parsed.ahead, 2);
    assert.equal(parsed.behind, 1);
    assert.equal(parsed.upstream, "origin/main");
    assert.equal(parsed.files[0].conflict, true);
    const origin = status.remotes[0].url;
    await assert.rejects(
      api.connectGitRepository("p", {
        repositoryUrl: "https://github.com/test/other",
      }),
      /Origin already/,
    );
    assert.equal(git(folder, ["remote", "get-url", "origin"]), origin);
    await assert.rejects(
      api.connectGitRepository("p", {
        repositoryUrl: "https://github.com/test/other",
        replaceOrigin: true,
        expectedOrigin: "stale",
      }),
      /Origin already/,
    );
    status = await api.connectGitRepository("p", {
      repositoryUrl: "https://github.com/test/other",
      replaceOrigin: true,
      expectedOrigin: origin,
    });
    assert.equal(status.remotes[0].githubUrl, "https://github.com/test/other");
    await assert.rejects(
      api.connectGitRepository("p", { repositoryUrl: "file:///tmp/repo" }),
      /GitHub repository URL/,
    );
    await fs.mkdir(path.join(folder, "subfolder"));
    roots.set("nested", path.join(folder, "subfolder"));
    assert.equal((await api.gitStatus("nested")).state, "nested-repository");
    await assert.rejects(
      api.connectGitRepository("nested", {
        repositoryUrl: "https://github.com/test/nested",
        initialize: true,
      }),
      /inside another/,
    );
    const worktree = path.join(temporary, "worktree");
    git(folder, ["worktree", "add", "-b", "worktree-test", worktree]);
    roots.set("worktree", worktree);
    assert.equal((await api.gitStatus("worktree")).branch, "worktree-test");
    git(folder, ["checkout", "--detach"]);
    status = await api.gitStatus("p");
    assert.equal(status.branch, null);
    assert.ok(status.head);
    assert.equal(
      api.githubRemoteUrl("git@github.com:Owner/Repo.git"),
      "https://github.com/Owner/Repo",
    );
    assert.equal(
      api.githubRemoteUrl("ssh://git@github.com/Owner/Repo.git"),
      "https://github.com/Owner/Repo",
    );
    assert.equal(
      api.githubRemoteUrl("https://github.com.evil/Owner/Repo"),
      null,
    );
    assert.equal(
      await fs.readFile(path.join(folder, "renamed file.txt"), "utf8"),
      "hello\nworld\nunstaged\n",
    );
    console.log(
      "Local Git passed: detection, unborn/detached/worktree branches, status, partial staging, literal paths, diffs, commits/log, unstage preservation, remote connection, replacement protection and nested-root isolation.",
    );
  } finally {
    const resolved = path.resolve(temporary);
    assert.equal(path.dirname(resolved), path.resolve(os.tmpdir()));
    assert.ok(path.basename(resolved).startsWith("nexspace-git-"));
    await fs.rm(resolved, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
