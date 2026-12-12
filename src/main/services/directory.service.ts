import { readdir, realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { getProjectById } from "./service";
import { assertID } from "./validation";
import type { DirectoryListing } from "../../shared/types/directory";

export async function directoryRoot(projectID: string): Promise<string | null> {
  assertID(projectID);
  const project = await getProjectById(projectID);
  if (!project) throw new Error("Project tidak ditemukan.");
  return project.localdir;
}

export async function resolveDirectoryEntry(
  root: string,
  entry: string,
): Promise<string> {
  if (typeof entry !== "string" || isAbsolute(entry) || entry.includes("\0")) {
    throw new Error("Path tidak valid.");
  }
  const canonicalRoot = await realpath(root);
  const target = await realpath(resolve(canonicalRoot, entry));
  const child = relative(canonicalRoot, target);
  if (child === ".." || child.startsWith(`..${sep}`) || isAbsolute(child)) {
    throw new Error("Path berada di luar root project.");
  }
  return target;
}

export async function listDirectory(
  projectID: string,
  entry = "",
): Promise<DirectoryListing> {
  const root = await directoryRoot(projectID);
  if (!root) return { status: "unlinked", root, relativePath: "", entries: [] };
  try {
    if (!(await stat(root)).isDirectory())
      return { status: "missing", root, relativePath: "", entries: [] };
  } catch (error) {
    if (
      ["ENOENT", "ENOTDIR"].includes(
        (error as NodeJS.ErrnoException).code ?? "",
      )
    ) {
      return { status: "missing", root, relativePath: "", entries: [] };
    }
    throw new Error("Folder tidak dapat diakses. Periksa izin aksesnya.");
  }
  const canonicalRoot = await realpath(root);
  const target = await resolveDirectoryEntry(root, entry);
  const entries = (await readdir(target, { withFileTypes: true })).map(
    (item) => ({
      name: item.name,
      relativePath: relative(canonicalRoot, resolve(target, item.name))
        .split(sep)
        .join("/"),
      kind: item.isSymbolicLink()
        ? ("symlink" as const)
        : item.isDirectory()
          ? ("directory" as const)
          : ("file" as const),
    }),
  );
  entries.sort(
    (a, b) =>
      Number(b.kind === "directory") - Number(a.kind === "directory") ||
      a.name.localeCompare(b.name, undefined, { numeric: true }),
  );
  return {
    status: "ready",
    root,
    relativePath: relative(canonicalRoot, target).split(sep).join("/"),
    entries,
  };
}
