import { execFile } from "node:child_process";
import { realpath, stat } from "node:fs/promises";
import { isAbsolute, relative } from "node:path";
import { directoryRoot } from "./directory.service";
import { updateProject } from "./project.service";
import type {
  ConnectGitRepositoryInput,
  GitFileChange,
  GitStatus,
} from "../../shared/types/git";

const pending = new Map<string, Promise<unknown>>();
function run(
  root: string,
  args: string[],
  allowed = [0],
): Promise<{ code: number; stdout: string; stderr: string }> {
  const env = { ...process.env };
  for (const name of Object.keys(env))
    if (name.startsWith("GIT_")) delete env[name];
  return new Promise((accept, reject) => {
    execFile(
      "git",
      [
        "--no-pager",
        "--literal-pathspecs",
        "-c",
        "color.ui=false",
        "-c",
        "core.fsmonitor=false",
        "-C",
        root,
        ...args,
      ],
      {
        env: {
          ...env,
          LC_ALL: "C",
          GIT_TERMINAL_PROMPT: "0",
          GIT_OPTIONAL_LOCKS: "0",
        },
        windowsHide: true,
        shell: false,
        timeout: 20000,
        maxBuffer: 8 * 1024 * 1024,
        encoding: "utf8",
      },
      (error, stdout, stderr) => {
        if ((error as NodeJS.ErrnoException | null)?.code === "ENOENT") {
          reject(
            new Error("GIT_UNAVAILABLE: Install Git and restart Nexspace."),
          );
          return;
        }
        const code = error
          ? Number((error as unknown as { code: number }).code)
          : 0;
        if (allowed.includes(code)) accept({ code, stdout, stderr });
        else
          reject(
            new Error(
              error?.killed
                ? "Git command timed out."
                : redact(stderr.trim()).slice(0, 1600) || "Git command failed.",
            ),
          );
      },
    );
  });
}
function redact(value: string) {
  return value.replace(/(https?:\/\/)[^\s/@]+@/gi, "$1");
}
export function githubRemoteUrl(value: string): string | null {
  const match = value
    .trim()
    .match(
      /^(?:https:\/\/(?:[^/@\s]+@)?github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w-]+)\/([\w.-]+?)\/?$/i,
    );
  if (!match) return null;
  const name = match[2].replace(/\.git$/i, "");
  return !name || name === "." || name === ".."
    ? null
    : `https://github.com/${match[1]}/${name}`;
}
const empty = (state: GitStatus["state"], root: string | null): GitStatus => ({
  state,
  root,
  branch: null,
  head: null,
  upstream: null,
  ahead: 0,
  behind: 0,
  files: [],
  remotes: [],
  commits: [],
});
async function rootFor(projectID: string) {
  const root = await directoryRoot(projectID);
  if (!root) return null;
  try {
    if (!(await stat(root)).isDirectory()) return null;
    return await realpath(root);
  } catch (error) {
    if (
      ["ENOENT", "ENOTDIR"].includes(
        (error as NodeJS.ErrnoException).code ?? "",
      )
    )
      return null;
    throw error;
  }
}
async function repositoryRoot(root: string) {
  const result = await run(root, ["rev-parse", "--show-toplevel"], [0, 128]);
  if (result.code === 0) return realpath(result.stdout.trim());
  if (/not a git repository/i.test(result.stderr)) return null;
  throw new Error(
    redact(result.stderr.trim()).slice(0, 1600) ||
      "Unable to inspect repository.",
  );
}
function samePath(a: string, b: string) {
  return relative(a, b) === "";
}
export function parseGitStatus(
  output: string,
): Pick<GitStatus, "branch" | "upstream" | "ahead" | "behind" | "files"> {
  const records = output.split("\0");
  const header = records.shift()?.replace(/^## /, "") ?? "";
  const unborn = header.replace(/^(No commits yet on|Initial commit on) /, "");
  const branch = header.startsWith("HEAD ") ? null : unborn.split("...")[0];
  const upstream = header.includes("...")
    ? header.split("...")[1].split(" [")[0]
    : null;
  const files: GitFileChange[] = [];
  for (let i = 0; i < records.length; i++) {
    const entry = records[i];
    if (!entry) continue;
    const index = entry[0],
      workingTree = entry[1],
      path = entry.slice(3);
    const oldPath =
      index === "R" ||
      index === "C" ||
      workingTree === "R" ||
      workingTree === "C"
        ? records[++i]
        : undefined;
    const conflict =
      index === "U" ||
      workingTree === "U" ||
      ["AA", "DD"].includes(index + workingTree);
    files.push({
      path,
      ...(oldPath ? { oldPath } : {}),
      index,
      workingTree,
      staged: ![" ", "?", "!"].includes(index),
      unstaged: workingTree !== " " && workingTree !== "!",
      conflict,
    });
  }
  return {
    branch,
    upstream,
    ahead: Number(header.match(/ahead (\d+)/)?.[1] ?? 0),
    behind: Number(header.match(/behind (\d+)/)?.[1] ?? 0),
    files,
  };
}
async function statusAt(root: string): Promise<GitStatus> {
  const parsed = parseGitStatus(
    (
      await run(root, [
        "status",
        "--porcelain=v1",
        "-z",
        "--branch",
        "--untracked-files=all",
      ])
    ).stdout,
  );
  const head = await run(
    root,
    ["rev-parse", "--verify", "--quiet", "HEAD"],
    [0, 1],
  );
  const remoteOutput = (await run(root, ["remote", "-v"])).stdout;
  const remotes = remoteOutput.split("\n").flatMap((line) => {
    const match = line.match(/^(\S+)\s+(.+) \(fetch\)$/);
    return match
      ? [
          {
            name: match[1],
            url: redact(match[2]),
            githubUrl: githubRemoteUrl(match[2]),
          },
        ]
      : [];
  });
  const commits: GitStatus["commits"] = [];
  if (head.code === 0) {
    const parts = (
      await run(root, [
        "log",
        "-10",
        "-z",
        "--format=%H%x00%h%x00%s%x00%an%x00%aI",
      ])
    ).stdout.split("\0");
    for (let i = 0; i + 4 < parts.length; i += 5)
      commits.push({
        id: parts[i],
        shortID: parts[i + 1],
        message: parts[i + 2],
        author: parts[i + 3],
        date: parts[i + 4],
      });
  }
  return {
    state: "ready",
    root,
    ...parsed,
    head: head.code === 0 ? head.stdout.trim() : null,
    remotes,
    commits,
  };
}
export async function gitStatus(projectID: string): Promise<GitStatus> {
  const configured = await directoryRoot(projectID);
  if (!configured) return empty("unlinked", null);
  const root = await rootFor(projectID);
  if (!root) return empty("missing", configured);
  try {
    const repo = await repositoryRoot(root);
    if (!repo) return empty("not-repository", root);
    if (!samePath(root, repo))
      return { ...empty("nested-repository", root), repositoryRoot: repo };
    return statusAt(root);
  } catch (error) {
    if ((error as Error).message.startsWith("GIT_UNAVAILABLE"))
      return empty("git-unavailable", root);
    throw error;
  }
}
async function requireRoot(projectID: string) {
  const status = await gitStatus(projectID);
  if (status.state !== "ready" || !status.root)
    throw new Error("Open a valid Git repository root first.");
  return status.root;
}
async function mutate<T>(
  projectID: string,
  action: (root: string) => Promise<T>,
  allowInitialize = false,
): Promise<T> {
  const root = allowInitialize
    ? await rootFor(projectID)
    : await requireRoot(projectID);
  if (!root) throw new Error("Connect an existing local folder first.");
  const previous = pending.get(root) ?? Promise.resolve();
  const next = previous.catch(() => {}).then(() => action(root));
  pending.set(root, next);
  try {
    return await next;
  } finally {
    if (pending.get(root) === next) pending.delete(root);
  }
}
function changePaths(
  files: GitFileChange[],
  path: string | undefined,
  staged: boolean,
) {
  if (
    path !== undefined &&
    (typeof path !== "string" ||
      !path ||
      path.includes("\0") ||
      isAbsolute(path) ||
      path.split(/[\\/]/).includes(".."))
  )
    throw new Error("Invalid file path.");
  const selected = files.filter(
    (file) =>
      (path === undefined || file.path === path) &&
      (staged ? file.staged : file.unstaged),
  );
  if (!selected.length)
    throw new Error("The file list has changed. Refresh Git status.");
  return [
    ...new Set(
      selected.flatMap((file) =>
        file.oldPath ? [file.path, file.oldPath] : [file.path],
      ),
    ),
  ];
}
export async function stageGitFiles(projectID: string, path?: string) {
  return mutate(projectID, async (root) => {
    const status = await statusAt(root);
    const paths = changePaths(status.files, path, false);
    await run(root, [
      "add",
      "-A",
      "--",
      ...(path === undefined ? ["."] : paths),
    ]);
    return statusAt(root);
  });
}
export async function unstageGitFiles(projectID: string, path?: string) {
  return mutate(projectID, async (root) => {
    const status = await statusAt(root);
    const paths = changePaths(status.files, path, true);
    await run(
      root,
      status.head
        ? ["restore", "--staged", "--", ...(path === undefined ? ["."] : paths)]
        : [
            "rm",
            "--cached",
            "--ignore-unmatch",
            "-r",
            "--",
            ...(path === undefined ? ["."] : paths),
          ],
    );
    return statusAt(root);
  });
}
export async function commitGitFiles(projectID: string, message: string) {
  if (
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 10000 ||
    message.includes("\0")
  )
    throw new Error("Enter a commit message (maximum 10000 characters).");
  return mutate(projectID, async (root) => {
    const status = await statusAt(root);
    if (status.files.some((file) => file.conflict))
      throw new Error("Resolve merge conflicts before committing.");
    if (!status.files.some((file) => file.staged))
      throw new Error("Stage files before committing.");
    await run(root, ["commit", "-m", message.trim()]);
    return statusAt(root);
  });
}
export async function gitDiff(
  projectID: string,
  path: string,
  staged: boolean,
): Promise<string> {
  if (typeof staged !== "boolean") throw new Error("Invalid diff mode.");
  const root = await requireRoot(projectID);
  const status = await statusAt(root);
  const paths = changePaths(status.files, path, staged);
  const file = status.files.find((file) => file.path === path)!;
  if (!staged && file.index === "?")
    return "Untracked file. Stage this file to preview its diff.";
  const result = await run(root, [
    "diff",
    "--no-ext-diff",
    "--no-textconv",
    "--no-color",
    ...(staged ? ["--cached"] : []),
    "--",
    ...paths,
  ]);
  return result.stdout.length > 200000
    ? result.stdout.slice(0, 200000) + "\n[Diff truncated]"
    : result.stdout ||
        "No text diff available (binary, permissions or submodule changes).";
}
export async function connectGitRepository(
  projectID: string,
  input: ConnectGitRepositoryInput,
) {
  if (
    !input ||
    typeof input !== "object" ||
    typeof input.repositoryUrl !== "string" ||
    (input.initialize !== undefined && typeof input.initialize !== "boolean") ||
    (input.replaceOrigin !== undefined &&
      typeof input.replaceOrigin !== "boolean")
  )
    throw new Error("Invalid repository connection.");
  const url = githubRemoteUrl(input.repositoryUrl);
  if (!url || !input.repositoryUrl.startsWith("https://github.com/"))
    throw new Error(
      "Enter a GitHub repository URL such as https://github.com/owner/repo.",
    );
  return mutate(
    projectID,
    async (root) => {
      const repo = await repositoryRoot(root);
      if (repo && !samePath(repo, root))
        throw new Error(
          "This folder is inside another repository. Choose its root folder instead.",
        );
      if (!repo) {
        if (!input.initialize)
          throw new Error(
            "This folder has no Git repository. Enable Initialize Git to continue.",
          );
        await run(root, ["init"]);
      }
      const before = await statusAt(root);
      const origin = before.remotes.find((remote) => remote.name === "origin");
      if (origin && origin.githubUrl?.toLowerCase() !== url.toLowerCase()) {
        if (!input.replaceOrigin || input.expectedOrigin !== origin.url)
          throw new Error(
            "Origin already exists or has changed. Refresh and explicitly confirm replacing it.",
          );
        await run(root, ["remote", "set-url", "origin", `${url}.git`]);
      } else if (!origin)
        await run(root, ["remote", "add", "origin", `${url}.git`]);
      await updateProject(projectID, { github: url });
      return statusAt(root);
    },
    true,
  );
}
