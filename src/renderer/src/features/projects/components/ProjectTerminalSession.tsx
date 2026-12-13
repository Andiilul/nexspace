import { Box, Button, Flex, Icon, Stack, Text } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { FiRefreshCw } from "react-icons/fi";
import "@xterm/xterm/css/xterm.css";
import type { Project } from "../../../../../shared/types/project";
import type {
  TerminalEvent,
  TerminalShell,
} from "../../../../../shared/types/terminal";
import { colors, palette } from "../../../../../shared/palette";

export default function ProjectTerminalSession({
  project,
  shell,
  tabID,
  active,
}: {
  project: Project;
  shell: TerminalShell;
  tabID: string;
  active: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const fitOnActivate = useRef<() => void>(() => {});
  const activeRef = useRef(active);
  activeRef.current = active;
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Starting...");
  useEffect(() => {
    if (active) fitOnActivate.current();
  }, [active]);
  useEffect(() => {
    if (!container.current) return;
    let disposed = false;
    let sessionID: string | null = null;
    let pending: TerminalEvent[] = [];
    const terminal = new Terminal({
      cursorBlink: true,
      fontSize: 13,
      scrollback: 5000,
      fontFamily: "Consolas, monospace",
      theme: {
        background: palette.canvas,
        foreground: palette.text,
        cursor: palette.accent,
      },
    });
    const fit = new FitAddon();
    terminal.loadAddon(fit);
    terminal.open(container.current);
    const updateTheme = () => {
      const style = getComputedStyle(document.documentElement);
      terminal.options.theme = {
        background:
          style.getPropertyValue("--nexspace-canvas").trim() || palette.canvas,
        foreground:
          style.getPropertyValue("--nexspace-text").trim() || palette.text,
        cursor:
          style.getPropertyValue("--nexspace-accent").trim() || palette.accent,
      };
    };
    updateTheme();
    const themeObserver = new MutationObserver(updateTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-palette", "data-theme-mode"],
    });
    fit.fit();
    setError("");
    setStatus("Starting…");
    function receive(event: TerminalEvent) {
      if (event.sessionID !== sessionID || disposed) return;
      if (event.data) terminal.write(event.data);
      if (event.exitCode !== undefined) {
        sessionID = null;
        setStatus(`Exited (${event.exitCode})`);
        terminal.writeln(`\r\n[Process exited: ${event.exitCode}]`);
      }
    }
    const unsubscribe = window.nexspace.terminal.onEvent((event) => {
      if (event.tabID !== tabID) return;
      if (sessionID) receive(event);
      else if (!disposed && pending.length < 256) pending.push(event);
    });
    const input = terminal.onData((data) => {
      if (sessionID)
        void window.nexspace.terminal.write(sessionID, data).catch((error) => {
          if (!disposed) setError(String(error));
        });
    });
    const fitTerminal = () => {
      if (!container.current?.clientHeight || !container.current?.clientWidth)
        return;
      fit.fit();
      if (sessionID)
        void window.nexspace.terminal
          .resize(sessionID, terminal.cols, terminal.rows)
          .catch(() => {});
    };
    fitOnActivate.current = fitTerminal;
    const observer = new ResizeObserver(fitTerminal);
    observer.observe(container.current);
    void window.nexspace.terminal
      .start(project.projectID, terminal.cols, terminal.rows, shell, tabID)
      .then((id) => {
        if (disposed) {
          void window.nexspace.terminal.close(id).catch(() => {});
          return;
        }
        sessionID = id;
        setStatus(shell === "cmd" ? "CMD" : "PowerShell");
        for (const event of pending) receive(event);
        pending = [];
        if (activeRef.current) {
          fitTerminal();
          terminal.focus();
        }
      })
      .catch((error) => {
        if (!disposed) {
          setError(error instanceof Error ? error.message : String(error));
          setStatus("Failed");
        }
      });
    return () => {
      disposed = true;
      unsubscribe();
      themeObserver.disconnect();
      observer.disconnect();
      input.dispose();
      terminal.dispose();
      if (sessionID)
        void window.nexspace.terminal.close(sessionID).catch(() => {});
    };
  }, [project.projectID, project.localdir, retry, shell, tabID]);

  return (
    <Stack gap="0" height="full" minHeight="0">
      <Flex gap="2" align="center" px="3" py="1" justify="space-between">
        <Text fontSize="xs" color={colors.textMuted}>
          {status}
        </Text>
        <Button
          size="xs"
          variant="ghost"
          title="Restart terminal"
          aria-label="Restart terminal"
          onClick={() => setRetry((value) => value + 1)}
        >
          <Icon as={FiRefreshCw} />
        </Button>
      </Flex>
      {error && (
        <Text role="alert" px="3" fontSize="xs" color={colors.warning}>
          {error}
        </Text>
      )}
      <Box p="3" pt="0" bg={colors.canvas} flex="1" minHeight="0">
        <Box
          ref={container}
          height="full"
          minWidth="0"
          css={{
            "& .xterm": { height: "100%", backgroundColor: colors.canvas },
            // xterm's stylesheet defaults the viewport to black. Keep the
            // unused space below the final terminal row in the active theme.
            "& .xterm .xterm-viewport": {
              backgroundColor: colors.canvas,
              overflowX: "hidden",
            },
            "& .xterm, & .xterm *": { userSelect: "text" },
            "& .xterm-helper-textarea": {
              padding: "0 !important",
              border: "0 !important",
              background: "transparent !important",
              outline: "none !important",
              resize: "none",
              width: "0",
              height: "0",
            },
          }}
        />
      </Box>
    </Stack>
  );
}
