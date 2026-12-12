const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const {
  createHash,
  randomUUID,
  createCipheriv,
  createDecipheriv,
  randomBytes,
} = require("node:crypto");
const { stripTypeScriptTypes } = require("node:module");

async function main() {
  const temporary = await fs.mkdtemp(
    path.join(os.tmpdir(), "nexspace-github-"),
  );
  const key = randomBytes(32);
  const safeStorage = {
    isAsyncEncryptionAvailable: async () => true,
    async encryptStringAsync(value) {
      const iv = randomBytes(12);
      const cipher = createCipheriv("aes-256-gcm", key, iv);
      return Buffer.concat([
        iv,
        cipher.update(value),
        cipher.final(),
        cipher.getAuthTag(),
      ]);
    },
    async decryptStringAsync(value) {
      const cipher = createDecipheriv(
        "aes-256-gcm",
        key,
        value.subarray(0, 12),
      );
      cipher.setAuthTag(value.subarray(-16));
      return {
        result: Buffer.concat([
          cipher.update(value.subarray(12, -16)),
          cipher.final(),
        ]).toString(),
        shouldReEncrypt: false,
      };
    },
  };
  let now = 100000;
  let tokenResponse = { error: "authorization_pending" };
  let apiStatus = 200;
  let networkFailure = false;
  let graphErrors = false;
  let pollCount = 0;
  const opened = [];
  const token = "secret-access-token-never-in-renderer";
  const fetchMock = async (url, options) => {
    if (networkFailure) throw new TypeError("fetch failed");
    if (url.endsWith("/device/code")) {
      assert.equal(options.body.get("client_id"), "test-client");
      assert.equal(options.body.get("scope"), "read:user");
      return Response.json({
        device_code: "device-private",
        user_code: "USER-CODE",
        verification_uri: "https://github.com/login/device",
        expires_in: 900,
        interval: 5,
      });
    }
    if (url.endsWith("/oauth/access_token")) {
      pollCount++;
      return Response.json(tokenResponse);
    }
    assert.equal(options.headers.Authorization, `Bearer ${token}`);
    if (apiStatus !== 200) return Response.json({}, { status: apiStatus });
    if (url.endsWith("/graphql")) {
      const body = JSON.parse(options.body);
      assert.equal(options.method, "POST");
      assert.ok(
        Date.parse(body.variables.to) >= Date.parse(body.variables.from),
      );
      if (graphErrors)
        return Response.json({ errors: [{ message: "Resource unavailable" }] });
      const year = Number(body.variables.from.slice(0, 4));
      return Response.json({
        data: {
          viewer: {
            contributionsCollection: body.query.includes("ContributionSummary")
              ? {
                  totalCommitContributions: 3,
                  totalIssueContributions: 1,
                  totalPullRequestContributions: 2,
                  totalPullRequestReviewContributions: 0,
                }
              : {
                  contributionYears: [year, year - 1],
                  contributionCalendar: {
                    totalContributions: 6,
                    weeks: [
                      {
                        firstDay: `${year}-01-01`,
                        contributionDays: [
                          {
                            date: `${year}-01-01`,
                            weekday: 4,
                            contributionCount: 6,
                            contributionLevel: "FOURTH_QUARTILE",
                          },
                        ],
                      },
                    ],
                  },
                },
          },
        },
      });
    }
    if (url.includes("/user/repos")) {
      assert.ok(url.includes("per_page=12"));
      const page = Number(new URL(url).searchParams.get("page"));
      return Response.json(
        [
          {
            id: page,
            name: "example",
            full_name: "test/example",
            html_url: "https://github.com/test/example",
            default_branch: "main",
            private: false,
          },
        ],
        {
          headers:
            page < 8
              ? {
                  link: '<https://api.github.com/user/repos?page=2>; rel="next", <https://api.github.com/user/repos?page=8>; rel="last"',
                }
              : {},
        },
      );
    }
    return Response.json({
      id: 42,
      login: "test",
      name: "Test User",
      public_repos: 1,
      followers: 3,
    });
  };
  const source = stripTypeScriptTypes(
    await fs.readFile(
      path.join(__dirname, "../src/main/services/github.service.ts"),
      "utf8",
    ),
  )
    .replace(/^import[\s\S]*?from ['"][^'"]+['"];?\s*$/gm, "")
    .replace(/export /g, "")
    .replaceAll(
      "import.meta.env.MAIN_VITE_GITHUB_CLIENT_ID",
      "configuredClientID",
    );
  const sharedSource = stripTypeScriptTypes(
    await fs.readFile(
      path.join(__dirname, "../src/shared/github-cache.ts"),
      "utf8",
    ),
  ).replace(/export /g, "");
  const shared = new Function(
    sharedSource +
      "\nreturn { GITHUB_CACHE_TTL, contributionCacheTTL, isGitHubCacheFresh };",
  )();
  const cacheSource = stripTypeScriptTypes(
    await fs.readFile(
      path.join(__dirname, "../src/main/services/github-cache.ts"),
      "utf8",
    ),
    { mode: "transform" },
  )
    .replace(/^import[\s\S]*?from ['"][^'"]+['"];?\s*$/gm, "")
    .replace(/export /g, "");
  const GitHubCache = new Function(
    "readFile",
    "writeFile",
    "mkdir",
    "rename",
    "rm",
    "join",
    "isGitHubCacheFresh",
    cacheSource + "\nreturn GitHubCache;",
  )(
    fs.readFile,
    fs.writeFile,
    fs.mkdir,
    fs.rename,
    fs.rm,
    path.join,
    shared.isGitHubCacheFresh,
  );
  function service(clientID = "test-client") {
    return new Function(
      "GitHubCache",
      "GITHUB_CACHE_TTL",
      "contributionCacheTTL",
      "createHash",
      "app",
      "safeStorage",
      "shell",
      "readFile",
      "writeFile",
      "mkdir",
      "rm",
      "rename",
      "join",
      "randomUUID",
      "fetch",
      "Date",
      "configuredClientID",
      source +
        "\nreturn { githubCached, githubSession, beginGitHubLogin, openGitHubLogin, pollGitHubLogin, cancelGitHubLogin, disconnectGitHub, githubProfile, githubRepositories, githubContributions };",
    )(
      GitHubCache,
      shared.GITHUB_CACHE_TTL,
      shared.contributionCacheTTL,
      createHash,
      { getPath: () => temporary },
      safeStorage,
      { openExternal: async (url) => opened.push(url) },
      fs.readFile,
      fs.writeFile,
      fs.mkdir,
      fs.rm,
      fs.rename,
      path.join,
      randomUUID,
      fetchMock,
      class extends Date {
        static now() {
          return now;
        }
      },
      clientID,
    );
  }
  try {
    const api = service();
    assert.deepEqual(await api.githubSession(), {
      configured: true,
      connected: false,
    });
    const login = await api.beginGitHubLogin(1);
    assert.ok(!JSON.stringify(login).includes("device-private"));
    await assert.rejects(
      () => api.openGitHubLogin(2, login.requestID),
      /dibatalkan/,
    );
    await api.openGitHubLogin(1, login.requestID);
    assert.deepEqual(opened, ["https://github.com/login/device"]);
    assert.equal(
      (await api.pollGitHubLogin(1, login.requestID)).status,
      "pending",
    );
    await api.pollGitHubLogin(1, login.requestID);
    assert.equal(pollCount, 1);
    now += 5000;
    tokenResponse = { error: "slow_down" };
    assert.equal((await api.pollGitHubLogin(1, login.requestID)).interval, 10);
    now += 10000;
    tokenResponse = {
      access_token: token,
      token_type: "bearer",
      expires_in: 3600,
    };
    assert.deepEqual(await api.pollGitHubLogin(1, login.requestID), {
      status: "connected",
    });
    assert.equal((await api.githubProfile()).login, "test");
    assert.equal((await api.githubRepositories()).hasMore, true);
    assert.equal((await api.githubRepositories()).totalPages, 8);
    assert.equal((await api.githubRepositories(2)).items[0].id, 2);
    assert.deepEqual(
      await api
        .githubRepositories(8)
        .then(({ hasMore, totalPages }) => ({ hasMore, totalPages })),
      { hasMore: false, totalPages: 8 },
    );
    const saved = await api.githubCached(2);
    assert.equal(saved.repositories.data.items[0].id, 2);
    networkFailure = true;
    assert.equal((await api.githubRepositories(2)).items[0].id, 2);
    assert.equal((await service().githubRepositories(2)).items[0].id, 2);
    await assert.rejects(
      () => api.githubRepositories(2, { force: true }),
      /GITHUB_NETWORK_ERROR/,
    );
    assert.equal((await api.githubSession()).connected, true);
    networkFailure = false;
    await assert.rejects(() => api.githubRepositories(0), /Halaman/);
    const encrypted = await fs.readFile(
      path.join(temporary, "github/session.enc"),
    );
    assert.ok(!encrypted.includes(Buffer.from(token)));
    assert.ok(!JSON.stringify(await api.githubSession()).includes(token));
    assert.equal((await service().githubSession()).connected, true);
    now = Date.now();
    const graphLogin = await api.beginGitHubLogin(1);
    await api.pollGitHubLogin(1, graphLogin.requestID);
    const contributions = await api.githubContributions(
      new Date().getUTCFullYear(),
    );
    assert.equal(contributions.total, 6);
    assert.equal(contributions.weeks[0].days[0].count, 6);
    assert.equal(contributions.summary.commits, 3);
    assert.equal((await api.githubContributions(2020)).year, 2020);
    await assert.rejects(() => api.githubContributions(2000), /Tahun/);
    await assert.rejects(
      () => api.githubContributions(new Date().getUTCFullYear() + 1),
      /Tahun/,
    );
    graphErrors = true;
    await assert.rejects(
      () => api.githubContributions(2020, { force: true }),
      /Statistik kontribusi/,
    );
    graphErrors = false;
    apiStatus = 401;
    await assert.rejects(
      () => api.githubProfile({ force: true }),
      /Login kembali/,
    );
    assert.equal((await api.githubSession()).connected, false);
    apiStatus = 200;
    const canceled = await api.beginGitHubLogin(1);
    api.cancelGitHubLogin(1);
    await assert.rejects(
      () => api.pollGitHubLogin(1, canceled.requestID),
      /dibatalkan/,
    );
    const expired = await api.beginGitHubLogin(1);
    now += 901000;
    await assert.rejects(
      () => api.pollGitHubLogin(1, expired.requestID),
      /kedaluwarsa/,
    );
    const denied = await api.beginGitHubLogin(1);
    tokenResponse = { error: "access_denied" };
    await assert.rejects(
      () => api.pollGitHubLogin(1, denied.requestID),
      /dibatalkan oleh user/,
    );
    await api.disconnectGitHub();
    assert.equal((await api.githubSession()).connected, false);
    await assert.rejects(
      () => service("").beginGitHubLogin(1),
      /belum dikonfigurasi/,
    );
    console.log(
      "GitHub OAuth checks passed: device flow, scopes, owner isolation, polling intervals, slow_down, encrypted persistence, API pagination, 401, cancellation, denial, expiry and missing configuration.",
    );
  } finally {
    assert.equal(
      path.dirname(path.resolve(temporary)),
      path.resolve(os.tmpdir()),
    );
    assert.ok(path.basename(temporary).startsWith("nexspace-github-"));
    await fs.rm(temporary, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
