export const GITHUB_CACHE_TTL = {
  profile: 5 * 60_000,
  repositories: 5 * 60_000,
  currentContributions: 15 * 60_000,
  pastContributions: 24 * 60 * 60_000,
} as const;
export interface GitHubCacheEntry<T> {
  data: T;
  updatedAt: number;
  etag?: string;
}
export function isGitHubCacheFresh(
  entry: { updatedAt: number } | null | undefined,
  ttl: number,
  now = Date.now(),
) {
  return Boolean(
    entry && now >= entry.updatedAt && now - entry.updatedAt < ttl,
  );
}
export function contributionCacheTTL(year: number) {
  return year === new Date().getUTCFullYear()
    ? GITHUB_CACHE_TTL.currentContributions
    : GITHUB_CACHE_TTL.pastContributions;
}
