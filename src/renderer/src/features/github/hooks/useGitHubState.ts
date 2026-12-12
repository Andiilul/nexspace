import { useCallback, useEffect, useRef, useState } from "react";
import type {
  GitHubDeviceLogin,
  GitHubProfile,
  GitHubRepository,
} from "../../../../../shared/types/github";
import {
  GITHUB_CACHE_TTL,
  isGitHubCacheFresh,
} from "../../../../../shared/github-cache";
export function useGitHubState() {
  const [configured, setConfigured] = useState(false);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingAction, setLoadingAction] = useState<"refresh" | "page" | null>(
    "refresh",
  );
  const [pendingPage, setPendingPage] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [online, setOnline] = useState(navigator.onLine);
  const [networkUnavailable, setNetworkUnavailable] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [repos, setRepos] = useState<GitHubRepository[]>([]);
  const [device, setDevice] = useState<GitHubDeviceLogin | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [error, setError] = useState("");
  const version = useRef(0);
  const pageRef = useRef(1);
  function failure(error: unknown) {
    const message =
      error instanceof Error ? error.message : "GitHub tidak dapat dihubungi.";
    if (message.includes("GITHUB_NETWORK_ERROR") || !navigator.onLine)
      setNetworkUnavailable(true);
    else setError(message);
  }
  const refresh = useCallback(async (force = true) => {
    const request = ++version.current;
    setLoading(true);
    setLoadingAction("refresh");
    setPendingPage(null);
    setError("");
    setNetworkUnavailable(false);
    try {
      const session = await window.nexspace.github.session();
      if (request !== version.current) return;
      setConfigured(session.configured);
      setConnected(session.connected);
      if (!session.connected) {
        setProfile(null);
        setRepos([]);
        setHasMore(false);
        setTotalPages(null);
        setPage(1);
        pageRef.current = 1;
        return;
      }
      const saved = await window.nexspace.github.cached(pageRef.current);
      if (request !== version.current) return;
      if (saved.profile) setProfile(saved.profile.data);
      if (saved.repositories) {
        setRepos(saved.repositories.data.items);
        setPage(pageRef.current);
        setHasMore(saved.repositories.data.hasMore);
        setTotalPages(saved.repositories.data.totalPages);
      }
      if (!navigator.onLine) {
        setNetworkUnavailable(true);
        return;
      }
      if (
        !force &&
        isGitHubCacheFresh(saved.profile, GITHUB_CACHE_TTL.profile) &&
        isGitHubCacheFresh(saved.repositories, GITHUB_CACHE_TTL.repositories)
      )
        return;
      const [user, repositories] = await Promise.all([
        window.nexspace.github.profile({ force }),
        window.nexspace.github.repositories(pageRef.current, { force }),
      ]);
      if (request !== version.current) return;
      setProfile(user);
      setRepos(repositories.items);
      setPage(pageRef.current);
      setHasMore(repositories.hasMore);
      setTotalPages(repositories.totalPages);
      setRefreshKey((value) => value + 1);
    } catch (error) {
      if (request === version.current) failure(error);
    } finally {
      if (request === version.current) {
        setLoading(false);
        setLoadingAction(null);
        setPendingPage(null);
      }
    }
  }, []);
  useEffect(() => {
    void refresh(false);
    return () => {
      version.current++;
    };
  }, [refresh]);
  useEffect(() => {
    const offline = () => {
      setOnline(false);
      setNetworkUnavailable(true);
      setLoading(false);
      setLoadingAction(null);
      setPendingPage(null);
      setDevice(null);
      setSigningIn(false);
      version.current++;
      void window.nexspace.github.cancelLogin().catch(() => {});
    };
    const restored = () => {
      setOnline(true);
      setNetworkUnavailable(false);
      void refresh(false);
    };
    window.addEventListener("offline", offline);
    window.addEventListener("online", restored);
    return () => {
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", restored);
    };
  }, [refresh]);
  useEffect(() => {
    if (!device) return;
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        if (Date.now() >= device!.expiresAt)
          throw new Error("Kode login kedaluwarsa. Mulai login lagi.");
        const result = await window.nexspace.github.pollLogin(
          device!.requestID,
        );
        if (disposed) return;
        if (result.status === "connected") {
          setDevice(null);
          setSigningIn(false);
          await refresh();
        } else timer = setTimeout(poll, result.interval * 1000);
      } catch (error) {
        if (!disposed) {
          setDevice(null);
          setSigningIn(false);
          failure(error);
        }
      }
    }
    timer = setTimeout(poll, device.interval * 1000);
    return () => {
      disposed = true;
      clearTimeout(timer);
    };
  }, [device, refresh]);
  async function connect() {
    const request = ++version.current;
    setSigningIn(true);
    setError("");
    setDevice(null);
    try {
      const login = await window.nexspace.github.beginLogin();
      if (request !== version.current) return;
      setDevice(login);
      await window.nexspace.github.openLogin(login.requestID);
    } catch (error) {
      if (request === version.current) {
        setSigningIn(false);
        failure(error);
      }
    }
  }
  async function cancel() {
    version.current++;
    setDevice(null);
    setSigningIn(false);
    setLoading(false);
    setLoadingAction(null);
    setPendingPage(null);
    await window.nexspace.github.cancelLogin().catch(() => {});
  }
  async function disconnect() {
    await cancel();
    setError("");
    try {
      await window.nexspace.github.disconnect();
      setConnected(false);
      setProfile(null);
      setRepos([]);
      setHasMore(false);
      setPage(1);
      pageRef.current = 1;
      setTotalPages(null);
      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : "Gagal logout.");
      return false;
    }
  }
  async function goToPage(target: number) {
    if (!Number.isInteger(target) || target < 1 || target === pageRef.current)
      return;
    if (totalPages !== null && target > totalPages) return;
    const request = ++version.current;
    setLoading(true);
    setLoadingAction("page");
    setPendingPage(target);
    setError("");
    setNetworkUnavailable(false);
    try {
      const saved = await window.nexspace.github.cached(target);
      if (request !== version.current) return;
      if (saved.repositories) {
        const result = saved.repositories.data;
        setRepos(result.items);
        setPage(target);
        pageRef.current = target;
        setHasMore(result.hasMore);
        setTotalPages(result.totalPages);
        if (
          !navigator.onLine ||
          isGitHubCacheFresh(saved.repositories, GITHUB_CACHE_TTL.repositories)
        )
          return;
      }
      if (!navigator.onLine) {
        setNetworkUnavailable(true);
        return;
      }
      const result = await window.nexspace.github.repositories(target);
      if (request !== version.current) return;
      setRepos(result.items);
      setPage(target);
      pageRef.current = target;
      setHasMore(result.hasMore);
      setTotalPages(result.totalPages);
    } catch (error) {
      if (request === version.current) failure(error);
    } finally {
      if (request === version.current) {
        setLoading(false);
        setLoadingAction(null);
        setPendingPage(null);
      }
    }
  }
  return {
    configured,
    connected,
    loading,
    loadingAction,
    pendingPage,
    refreshKey,
    offline: !online || networkUnavailable,
    signingIn,
    profile,
    repos,
    device,
    page,
    totalPages,
    hasMore,
    error,
    connect,
    cancel,
    disconnect,
    goToPage,
    refresh,
  };
}
