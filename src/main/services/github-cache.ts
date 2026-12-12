import { readFile, writeFile, mkdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import {
  isGitHubCacheFresh,
  type GitHubCacheEntry,
} from "../../shared/github-cache";

/** Main-process cache. Only API data goes here, never credentials. */
export class GitHubCache {
  private scope = "";
  private epoch = 0;
  private entries = new Map<string, GitHubCacheEntry<unknown>>();
  private pending = new Map<string, Promise<unknown>>();
  private loading: Promise<void> = Promise.resolve();
  private writes: Promise<unknown> = Promise.resolve();
  constructor(private directory: () => string) {}

  private file(scope = this.scope) {
    return join(this.directory(), `${scope}.json`);
  }
  private async prepare(scope: string) {
    if (!/^[a-f0-9]{64}$/.test(scope))
      throw new Error("Identitas cache GitHub tidak valid.");
    if (this.scope !== scope) {
      this.scope = scope;
      this.entries.clear();
      this.pending.clear();
      const epoch = ++this.epoch;
      this.loading = (async () => {
        try {
          const bytes = await readFile(this.file(scope));
          if (bytes.length > 10_000_000) return;
          const saved = JSON.parse(bytes.toString());
          if (
            epoch !== this.epoch ||
            saved.version !== 1 ||
            saved.scope !== scope ||
            !Array.isArray(saved.entries)
          )
            return;
          for (const [key, entry] of saved.entries.slice(-128)) {
            if (
              typeof key === "string" &&
              /^(profile|repositories:\d+|contributions:\d+)$/.test(key) &&
              entry &&
              typeof entry.updatedAt === "number" &&
              entry.data
            ) {
              this.entries.set(key, entry);
            }
          }
        } catch {
          /* Missing or corrupt cache is a cache miss, not a login failure. */
        }
      })();
    }
    await this.loading;
  }
  async peek<T>(
    scope: string,
    key: string,
  ): Promise<GitHubCacheEntry<T> | null> {
    await this.prepare(scope);
    return (this.entries.get(key) as GitHubCacheEntry<T>) ?? null;
  }
  async get<T>(
    scope: string,
    key: string,
    ttl: number,
    force: boolean,
    fetcher: (
      saved: GitHubCacheEntry<T> | null,
    ) => Promise<{ data: T; etag?: string }>,
  ): Promise<T> {
    await this.prepare(scope);
    const saved = this.entries.get(key) as GitHubCacheEntry<T> | undefined;
    if (!force && isGitHubCacheFresh(saved, ttl)) return saved!.data;
    const existing = this.pending.get(key);
    if (existing) return existing as Promise<T>;
    const epoch = this.epoch;
    const request = (async () => {
      const result = await fetcher(saved ?? null);
      if (epoch !== this.epoch || this.scope !== scope)
        throw new Error("Sesi GitHub sudah berubah.");
      this.entries.delete(key);
      this.entries.set(key, { ...result, updatedAt: Date.now() });
      while (this.entries.size > 128)
        this.entries.delete(this.entries.keys().next().value!);
      const json = JSON.stringify({
        version: 1,
        scope,
        entries: [...this.entries],
      });
      const file = this.file(scope);
      this.writes = this.writes
        .catch(() => {})
        .then(async () => {
          if (epoch !== this.epoch) return;
          await mkdir(this.directory(), { recursive: true });
          await writeFile(file + ".tmp", json, { mode: 0o600 });
          await rename(file + ".tmp", file);
        });
      // A cache-disk failure must not discard successful network data.
      await this.writes.catch(() => {});
      return result.data;
    })();
    this.pending.set(key, request);
    try {
      return await request;
    } finally {
      if (this.pending.get(key) === request) this.pending.delete(key);
    }
  }
  async clear() {
    const scope = this.scope;
    ++this.epoch;
    this.scope = "";
    this.entries.clear();
    this.pending.clear();
    await this.writes.catch(() => {});
    if (scope) {
      await rm(this.file(scope), { force: true });
      await rm(this.file(scope) + ".tmp", { force: true });
    }
  }
}
