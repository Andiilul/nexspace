import { useEffect, useRef, useState } from "react";
import type { GitHubContributions } from "../../../../../shared/types/github";
import {
  contributionCacheTTL,
  isGitHubCacheFresh,
} from "../../../../../shared/github-cache";
import { useGitHub } from "../github";

export function useGitHubContributions() {
  const github = useGitHub();
  const currentYear = new Date().getUTCFullYear();
  const [year, setYear] = useState(currentYear);
  const [data, setData] = useState<GitHubContributions | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const force = useRef(false);
  const refreshKey = useRef(github.refreshKey);
  const owner = useRef<number | undefined>(undefined);
  useEffect(() => {
    let active = true;
    if (owner.current !== github.profile?.id) {
      owner.current = github.profile?.id;
      setData(null);
    }
    if (!github.connected || !github.profile) return;
    const forced = force.current || refreshKey.current !== github.refreshKey;
    force.current = false;
    refreshKey.current = github.refreshKey;
    async function load() {
      try {
        const saved = (await window.nexspace.github.cached(1, year))
          .contributions;
        if (!active) return;
        if (saved) setData(saved.data);
        if (
          github.offline ||
          (!forced && isGitHubCacheFresh(saved, contributionCacheTTL(year)))
        )
          return;
        setLoading(true);
        setError("");
        const result = await window.nexspace.github.contributions(year, {
          force: forced,
        });
        if (active) setData(result);
      } catch (error) {
        if (active)
          setError(
            error instanceof Error
              ? error.message
              : "GitHub contributions are unavailable.",
          );
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [
    github.connected,
    github.profile?.id,
    github.offline,
    github.refreshKey,
    year,
    attempt,
  ]);
  return {
    currentYear,
    year,
    setYear,
    data,
    loading,
    error,
    retry: () => {
      force.current = true;
      setAttempt((value) => value + 1);
    },
  };
}
