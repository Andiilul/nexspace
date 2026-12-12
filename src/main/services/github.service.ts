import { GitHubCache } from "./github-cache";
import {
  GITHUB_CACHE_TTL,
  contributionCacheTTL,
} from "../../shared/github-cache";
import { app, safeStorage, shell } from "electron";
import { readFile, writeFile, mkdir, rm, rename } from "node:fs/promises";
import { join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import type {
  GitHubCacheSnapshot,
  GitHubReadOptions,
  GitHubRepositoryPage,
  GitHubContributions,
  GitHubDeviceLogin,
  GitHubPollResult,
  GitHubProfile,
  GitHubRepository,
  GitHubSession,
} from "../../shared/types/github";

// Public application identifier, compiled into the main process. Never put a Client Secret in Electron.
const clientID = (import.meta.env.MAIN_VITE_GITHUB_CLIENT_ID ?? "").trim();
type Credential = { accessToken: string; expiresAt: number | null };
type Login = GitHubDeviceLogin & {
  deviceCode: string;
  nextPollAt: number;
  generation: number;
  busy: boolean;
};
let credential: Credential | null | undefined;
let generation = 0;
const logins = new Map<number, Login>();
let tokenMutation: Promise<unknown> = Promise.resolve();
const githubCache = new GitHubCache(() =>
  join(app.getPath("userData"), "github", "cache"),
);
const tokenPath = () => join(app.getPath("userData"), "github", "session.enc");

function mutateToken<T>(action: () => Promise<T>): Promise<T> {
  const next = tokenMutation.then(action, action);
  tokenMutation = next.catch(() => {});
  return next;
}
async function loadCredential() {
  await tokenMutation;
  if (credential !== undefined) return credential;
  const version = generation;
  try {
    if (!(await safeStorage.isAsyncEncryptionAvailable()))
      return (credential = null);
    const decrypted = await safeStorage.decryptStringAsync(
      await readFile(tokenPath()),
    );
    const data = JSON.parse(decrypted.result);
    if (version !== generation) return credential ?? null;
    credential =
      typeof data.accessToken === "string" &&
      (data.expiresAt === null || typeof data.expiresAt === "number")
        ? data
        : null;
    if (credential && decrypted.shouldReEncrypt) {
      const value = credential;
      await mutateToken(async () => {
        if (version === generation) await persistToken(value);
      });
    }
  } catch (error) {
    if (version !== generation) return credential ?? null;
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      // Unreadable or moved credentials are never treated as valid credentials.
      credential = null;
    } else credential = null;
  }
  return credential;
}
async function persistToken(value: Credential) {
  if (credential?.accessToken !== value.accessToken) await githubCache.clear();
  if (!(await safeStorage.isAsyncEncryptionAvailable()))
    throw new Error(
      "Penyimpanan login terenkripsi tidak tersedia di perangkat ini.",
    );
  const file = tokenPath();
  await mkdir(join(app.getPath("userData"), "github"), { recursive: true });
  const temporary = file + ".tmp";
  await writeFile(
    temporary,
    await safeStorage.encryptStringAsync(JSON.stringify(value)),
    { mode: 0o600 },
  );
  await rename(temporary, file);
  credential = value;
}
export async function githubSession(): Promise<GitHubSession> {
  const value = await loadCredential();
  return {
    configured: Boolean(clientID),
    connected: Boolean(
      value && (!value.expiresAt || value.expiresAt > Date.now()),
    ),
  };
}
async function githubFetch(url: string, options: RequestInit) {
  try {
    return await fetch(url, options);
  } catch {
    throw new Error(
      "GITHUB_NETWORK_ERROR: GitHub tidak dapat dihubungi. Periksa koneksi internet lalu coba lagi.",
    );
  }
}
async function oauth(
  path: string,
  data: Record<string, string>,
): Promise<Record<string, any>> {
  const response = await githubFetch(`https://github.com/login/${path}`, {
    method: "POST",
    redirect: "error",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(data),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok)
    throw new Error(`GitHub login tidak tersedia (HTTP ${response.status}).`);
  return response.json();
}
export async function beginGitHubLogin(
  owner: number,
): Promise<GitHubDeviceLogin> {
  if (!clientID)
    throw new Error(
      "GitHub OAuth belum dikonfigurasi untuk build Nexspace ini.",
    );
  if (!(await safeStorage.isAsyncEncryptionAvailable()))
    throw new Error("Penyimpanan login terenkripsi tidak tersedia.");
  const version = ++generation;
  logins.delete(owner);
  const data = await oauth("device/code", {
    client_id: clientID,
    scope: "read:user",
  });
  if (version !== generation) throw new Error("Login dibatalkan.");
  if (
    data.error ||
    typeof data.device_code !== "string" ||
    typeof data.user_code !== "string" ||
    data.verification_uri !== "https://github.com/login/device" ||
    !Number.isFinite(data.expires_in)
  ) {
    throw new Error(
      data.error === "device_flow_disabled"
        ? "Aktifkan Device Flow di pengaturan OAuth App Nexspace."
        : "GitHub menolak permintaan login. Periksa Client ID dan Device Flow.",
    );
  }
  const login: Login = {
    requestID: randomUUID(),
    userCode: data.user_code,
    verificationUrl: data.verification_uri,
    deviceCode: data.device_code,
    expiresAt: Date.now() + data.expires_in * 1000,
    interval: Math.max(5, Number(data.interval) || 5),
    nextPollAt: 0,
    generation: version,
    busy: false,
  };
  logins.set(owner, login);
  return publicLogin(login);
}
function publicLogin({
  requestID,
  userCode,
  verificationUrl,
  expiresAt,
  interval,
}: Login): GitHubDeviceLogin {
  return { requestID, userCode, verificationUrl, expiresAt, interval };
}
function activeLogin(owner: number, requestID: string) {
  const login = logins.get(owner);
  if (
    !login ||
    login.requestID !== requestID ||
    login.generation !== generation
  )
    throw new Error("Login sudah dibatalkan.");
  if (login.expiresAt <= Date.now()) {
    logins.delete(owner);
    throw new Error("Kode login kedaluwarsa. Mulai login lagi.");
  }
  return login;
}
export async function openGitHubLogin(owner: number, requestID: string) {
  const login = activeLogin(owner, requestID);
  await shell.openExternal(login.verificationUrl);
}
export async function pollGitHubLogin(
  owner: number,
  requestID: string,
): Promise<GitHubPollResult> {
  const login = activeLogin(owner, requestID);
  if (login.busy || Date.now() < login.nextPollAt)
    return { status: "pending", interval: login.interval };
  login.busy = true;
  login.nextPollAt = Date.now() + login.interval * 1000;
  try {
    const data = await oauth("oauth/access_token", {
      client_id: clientID,
      device_code: login.deviceCode,
      grant_type: "urn:ietf:params:oauth:grant-type:device_code",
    });
    activeLogin(owner, requestID);
    if (data.error === "authorization_pending")
      return { status: "pending", interval: login.interval };
    if (data.error === "slow_down") {
      login.interval += 5;
      login.nextPollAt = Date.now() + login.interval * 1000;
      return { status: "pending", interval: login.interval };
    }
    if (
      data.error ||
      typeof data.access_token !== "string" ||
      data.token_type?.toLowerCase() !== "bearer"
    ) {
      logins.delete(owner);
      throw new Error(
        data.error === "access_denied"
          ? "Login GitHub dibatalkan oleh user."
          : "Login GitHub gagal atau kode kedaluwarsa. Coba lagi.",
      );
    }
    // Validate account identity before accepting a token. The token never reaches the renderer.
    await githubRequest("/user", data.access_token);
    await mutateToken(async () => {
      activeLogin(owner, requestID);
      await persistToken({
        accessToken: data.access_token,
        expiresAt: Number.isFinite(data.expires_in)
          ? Date.now() + data.expires_in * 1000
          : null,
      });
    });
    logins.delete(owner);
    return { status: "connected" };
  } finally {
    login.busy = false;
  }
}
export function cancelGitHubLogin(owner: number) {
  logins.delete(owner);
  generation++;
}
export async function disconnectGitHub() {
  generation++;
  logins.clear();
  // Load the account cache scope even when disconnecting immediately after restart.
  if (await loadCredential())
    await githubCache.peek(await cacheScope(), "profile");
  await mutateToken(async () => {
    credential = null;
    await githubCache.clear();
    await rm(tokenPath(), { force: true });
  });
}
async function githubRequest(
  path: string,
  token?: string,
  options: RequestInit = {},
) {
  const value = token ? null : await loadCredential();
  if (!token && (!value || (value.expiresAt && value.expiresAt <= Date.now())))
    throw new Error("Login GitHub diperlukan.");
  const response = await githubFetch(`https://api.github.com${path}`, {
    ...options,
    redirect: "error",
    signal: AbortSignal.timeout(20000),
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...((options.headers as Record<string, string>) ?? {}),
      Authorization: `Bearer ${token ?? value!.accessToken}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Nexspace",
    },
  });
  if (response.status === 304) return response;
  if (!response.ok) {
    if (response.status === 401 && !token) {
      await mutateToken(async () => {
        if (credential === value) {
          credential = null;
          await githubCache.clear();
          await rm(tokenPath(), { force: true });
        }
      });
    }
    throw new Error(
      response.status === 401
        ? "Sesi GitHub tidak valid. Login kembali."
        : response.status === 403 || response.status === 429
          ? "GitHub membatasi akses. Coba lagi nanti atau periksa izin akun."
          : `Gagal membaca GitHub (HTTP ${response.status}).`,
    );
  }
  return response;
}
async function cacheScope() {
  const value = await loadCredential();
  if (!value || (value.expiresAt && value.expiresAt <= Date.now()))
    throw new Error("Login GitHub diperlukan.");
  return createHash("sha256")
    .update(clientID + ":" + value.accessToken)
    .digest("hex");
}
function forceRead(options?: GitHubReadOptions) {
  if (
    options &&
    (typeof options !== "object" ||
      (options.force !== undefined && typeof options.force !== "boolean"))
  )
    throw new Error("Opsi cache tidak valid.");
  return options?.force === true;
}
export async function githubCached(
  page = 1,
  year?: number,
): Promise<GitHubCacheSnapshot> {
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    page > 10000 ||
    (year !== undefined &&
      (!Number.isInteger(year) ||
        year < 2007 ||
        year > new Date().getUTCFullYear()))
  )
    throw new Error("Parameter cache tidak valid.");
  const scope = await cacheScope();
  const [profile, repositories, contributions] = await Promise.all([
    githubCache.peek<GitHubProfile>(scope, "profile"),
    githubCache.peek<GitHubRepositoryPage>(scope, `repositories:${page}`),
    year === undefined
      ? Promise.resolve(null)
      : githubCache.peek<GitHubContributions>(scope, `contributions:${year}`),
  ]);
  return { profile, repositories, contributions };
}
export async function githubProfile(
  options?: GitHubReadOptions,
): Promise<GitHubProfile> {
  return githubCache.get(
    await cacheScope(),
    "profile",
    GITHUB_CACHE_TTL.profile,
    forceRead(options),
    async (saved) => {
      const response = await githubRequest("/user", undefined, {
        headers: saved?.etag ? { "If-None-Match": saved.etag } : {},
      });
      if (response.status === 304 && saved)
        return { data: saved.data, etag: saved.etag };
      const data = await response.json();
      return {
        etag: response.headers.get("etag") ?? undefined,
        data: {
          id: data.id,
          login: data.login,
          name: data.name,
          bio: data.bio,
          avatarUrl: data.avatar_url,
          url: data.html_url,
          publicRepos: data.public_repos,
          followers: data.followers,
        },
      };
    },
  );
}
export async function githubRepositories(
  page = 1,
  options?: GitHubReadOptions,
): Promise<GitHubRepositoryPage> {
  if (!Number.isInteger(page) || page < 1 || page > 10000)
    throw new Error("Halaman repository tidak valid.");
  return githubCache.get(
    await cacheScope(),
    `repositories:${page}`,
    GITHUB_CACHE_TTL.repositories,
    forceRead(options),
    async (saved) => {
      const response = await githubRequest(
        `/user/repos?visibility=public&affiliation=owner,collaborator,organization_member&sort=updated&per_page=12&page=${page}`,
        undefined,
        { headers: saved?.etag ? { "If-None-Match": saved.etag } : {} },
      );
      if (response.status === 304 && saved)
        return { data: saved.data, etag: saved.etag };
      const data = await response.json();
      if (!Array.isArray(data))
        throw new Error("Daftar repository GitHub tidak valid.");
      const link = response.headers.get("link") ?? "";
      const hasMore = /rel="next"/.test(link);
      const last = link.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/);
      return {
        etag: response.headers.get("etag") ?? undefined,
        data: {
          items: data.map((item) => ({
            id: item.id,
            name: item.name,
            fullName: item.full_name,
            description: item.description,
            private: item.private,
            language: item.language,
            updatedAt: item.updated_at,
            url: item.html_url,
            defaultBranch: item.default_branch,
          })),
          hasMore,
          totalPages: last ? Number(last[1]) : hasMore ? null : page,
        },
      };
    },
  );
}

async function graphql(query: string, variables: Record<string, string>) {
  const response = await githubRequest("/graphql", undefined, {
    method: "POST",
    body: JSON.stringify({ query, variables }),
  });
  const result = await response.json();
  if (result.errors?.length || !result.data?.viewer)
    throw new Error(
      "Statistik kontribusi GitHub tidak dapat dimuat. Coba lagi nanti.",
    );
  return result.data.viewer;
}

export async function githubContributions(
  year: number,
  options?: GitHubReadOptions,
): Promise<GitHubContributions> {
  const currentYear = new Date().getUTCFullYear();
  if (!Number.isInteger(year) || year < 2007 || year > currentYear)
    throw new Error("Tahun kontribusi tidak valid.");
  return githubCache.get(
    await cacheScope(),
    `contributions:${year}`,
    contributionCacheTTL(year),
    forceRead(options),
    async () => {
      const variables = {
        from: new Date(Date.UTC(year, 0, 1)).toISOString(),
        to: new Date(
          Math.min(Date.UTC(year + 1, 0, 1) - 1000, Date.now()),
        ).toISOString(),
      };
      // Separate the calendar and summary queries to keep each GraphQL response small.
      const [calendar, summary] = await Promise.all([
        graphql(
          `
            query ContributionCalendar($from: DateTime!, $to: DateTime!) {
              viewer {
                contributionsCollection(from: $from, to: $to) {
                  contributionYears
                  contributionCalendar {
                    totalContributions
                    weeks {
                      firstDay
                      contributionDays {
                        date
                        weekday
                        contributionCount
                        contributionLevel
                      }
                    }
                  }
                }
              }
            }
          `,
          variables,
        ),
        graphql(
          `
            query ContributionSummary($from: DateTime!, $to: DateTime!) {
              viewer {
                contributionsCollection(from: $from, to: $to) {
                  totalCommitContributions
                  totalIssueContributions
                  totalPullRequestContributions
                  totalPullRequestReviewContributions
                }
              }
            }
          `,
          variables,
        ),
      ]);
      const collection = calendar.contributionsCollection;
      const stats = summary.contributionsCollection;
      if (!collection?.contributionCalendar || !stats)
        throw new Error("Data kontribusi GitHub tidak tersedia.");
      return {
        data: {
          year,
          years: [
            ...new Set<number>([
              currentYear,
              ...(collection.contributionYears ?? []),
            ]),
          ].sort((a, b) => b - a),
          total: collection.contributionCalendar.totalContributions,
          weeks: collection.contributionCalendar.weeks.map((week: any) => ({
            firstDay: week.firstDay,
            days: week.contributionDays.map((day: any) => ({
              date: day.date,
              weekday: day.weekday,
              count: day.contributionCount,
              level: day.contributionLevel,
            })),
          })),
          summary: {
            commits: stats.totalCommitContributions,
            issues: stats.totalIssueContributions,
            pullRequests: stats.totalPullRequestContributions,
            reviews: stats.totalPullRequestReviewContributions,
          },
        },
      };
    },
  );
}
