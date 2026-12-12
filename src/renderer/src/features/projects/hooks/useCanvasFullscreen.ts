import { useCallback, useEffect, useRef, useState } from "react";

/** Element fullscreen is separate from the Electron window's F11 fullscreen. */
export function useCanvasFullscreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const exit = useCallback(async () => {
    if (
      document.fullscreenElement === ref.current &&
      document.fullscreenElement
    )
      await document.exitFullscreen();
  }, []);
  useEffect(() => {
    const element = ref.current;
    const changed = () =>
      setIsFullscreen(
        Boolean(element && document.fullscreenElement === element),
      );
    const key = (event: KeyboardEvent) => {
      if (
        document.fullscreenElement !== element ||
        !element ||
        !["Escape", "F11"].includes(event.key)
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) void exit().catch((error) => setError(String(error)));
    };
    document.addEventListener("fullscreenchange", changed);
    document.addEventListener("keydown", key, true);
    const unsubscribe = window.nexspace.onExitElementFullscreen(() => {
      void exit().catch((error) => setError(String(error)));
    });
    changed();
    return () => {
      document.removeEventListener("fullscreenchange", changed);
      document.removeEventListener("keydown", key, true);
      unsubscribe();
      if (element && document.fullscreenElement === element)
        void document.exitFullscreen().catch(() => {});
    };
  }, [exit]);
  async function toggle() {
    if (busy.current || !ref.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      if (document.fullscreenElement === ref.current) await exit();
      else await ref.current.requestFullscreen({ navigationUI: "hide" });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Canvas fullscreen is unavailable.",
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return { ref, isFullscreen, pending, error, toggle };
}
