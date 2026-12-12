export interface GitHubProfile {
  id: number;
  login: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string;
  url: string;
  publicRepos: number;
  followers: number;
}
export interface GitHubRepository {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  private: boolean;
  language: string | null;
  updatedAt: string;
  url: string;
  defaultBranch: string;
}
export interface GitHubSession {
  configured: boolean;
  connected: boolean;
}
export interface GitHubDeviceLogin {
  requestID: string;
  userCode: string;
  verificationUrl: string;
  expiresAt: number;
  interval: number;
}
export type GitHubPollResult =
  { status: "pending"; interval: number } | { status: "connected" };
export interface GitHubCacheSnapshot {
  profile: import("../github-cache").GitHubCacheEntry<GitHubProfile> | null;
  repositories:
    import("../github-cache").GitHubCacheEntry<GitHubRepositoryPage> | null;
  contributions:
    import("../github-cache").GitHubCacheEntry<GitHubContributions> | null;
}
export interface GitHubRepositoryPage {
  items: GitHubRepository[];
  hasMore: boolean;
  totalPages: number | null;
}
export interface GitHubReadOptions {
  force?: boolean;
}
export interface GitHubApi {
  cached: (page?: number, year?: number) => Promise<GitHubCacheSnapshot>;
  contributions: (
    year: number,
    options?: GitHubReadOptions,
  ) => Promise<GitHubContributions>;
  session: () => Promise<GitHubSession>;
  beginLogin: () => Promise<GitHubDeviceLogin>;
  openLogin: (requestID: string) => Promise<void>;
  pollLogin: (requestID: string) => Promise<GitHubPollResult>;
  cancelLogin: () => Promise<void>;
  disconnect: () => Promise<void>;
  profile: (options?: GitHubReadOptions) => Promise<GitHubProfile>;
  repositories: (
    page?: number,
    options?: GitHubReadOptions,
  ) => Promise<GitHubRepositoryPage>;
}

export interface GitHubContributionDay {
  date: string;
  weekday: number;
  count: number;
  level:
    | "NONE"
    | "FIRST_QUARTILE"
    | "SECOND_QUARTILE"
    | "THIRD_QUARTILE"
    | "FOURTH_QUARTILE";
}
export interface GitHubContributions {
  year: number;
  years: number[];
  total: number;
  weeks: { firstDay: string; days: GitHubContributionDay[] }[];
  summary: {
    commits: number;
    issues: number;
    pullRequests: number;
    reviews: number;
  };
}
