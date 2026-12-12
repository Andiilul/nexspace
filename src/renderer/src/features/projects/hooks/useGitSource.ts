import { useCallback, useEffect, useRef, useState } from "react";
import type { GitStatus } from "../../../../../shared/types/git";

export function useGitSource(projectID: string, localdir: string | null) {
  const [status, setStatus] = useState<GitStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const version = useRef(0);
  const mutating = useRef(false);
  const refresh = useCallback(async () => {
    if (mutating.current) return;
    const request = ++version.current;
    setLoading(true);
    setError("");
    try {
      const result = await window.nexspace.git.status(projectID);
      if (request === version.current) setStatus(result);
    } catch (error) {
      if (request === version.current)
        setError(
          error instanceof Error ? error.message : "Unable to read Git status.",
        );
    } finally {
      if (request === version.current) setLoading(false);
    }
  }, [projectID, localdir]);
  useEffect(() => {
    mutating.current = false;
    setBusy(false);
    setStatus(null);
    void refresh();
    const focused = () => void refresh();
    window.addEventListener("focus", focused);
    return () => {
      ++version.current;
      window.removeEventListener("focus", focused);
    };
  }, [refresh]);
  async function mutate(action: () => Promise<GitStatus>): Promise<boolean> {
    if (mutating.current) return false;
    mutating.current = true;
    const request = ++version.current;
    setBusy(true);
    setError("");
    try {
      const result = await action();
      if (request === version.current) setStatus(result);
      return true;
    } catch (error) {
      if (request === version.current)
        setError(
          error instanceof Error ? error.message : "Git operation failed.",
        );
      return false;
    } finally {
      if (request === version.current) mutating.current = false;
      if (request === version.current) {
        setBusy(false);
        setLoading(false);
      }
    }
  }
  return {
    status,
    loading,
    busy,
    error,
    refresh,
    stage: (path?: string) =>
      mutate(() => window.nexspace.git.stage(projectID, path)),
    unstage: (path?: string) =>
      mutate(() => window.nexspace.git.unstage(projectID, path)),
    commit: (message: string) =>
      mutate(() => window.nexspace.git.commit(projectID, message)),
  };
}
export function useGitDiff(
  projectID: string,
  path: string | undefined,
  staged: boolean,
  snapshot: GitStatus | null,
) {
  const [diff, setDiff] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setDiff("");
    setError("");
    if (!path) {
      setLoading(false);
      return;
    }
    setLoading(true);
    void window.nexspace.git
      .diff(projectID, path, staged)
      .then((result) => {
        if (active) setDiff(result);
      })
      .catch((error) => {
        if (active)
          setError(
            error instanceof Error ? error.message : "Unable to read diff.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [projectID, path, staged, snapshot]);
  return { diff, loading, error };
}
