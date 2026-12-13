import { useWorkspace } from "../../../app/workspace";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { Box, Button, Flex, Icon, Portal, Stack, Text } from "@chakra-ui/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { FiChevronUp, FiMinus, FiPlus, FiTerminal, FiX } from "react-icons/fi";
import type { Project } from "../../../../../shared/types/project";
import type { TerminalShell } from "../../../../../shared/types/terminal";
import { colors } from "../../../../../shared/palette";
import ProjectTerminalSession from "./ProjectTerminalSession";

interface TerminalTab {
  id: string;
  shell: TerminalShell;
  number: number;
}
const label = (shell: TerminalShell) =>
  shell === "cmd" ? "CMD" : "PowerShell";

export default function ProjectTerminal({
  project,
  onClose,
  reopenSignal = 0,
}: {
  project: Project;
  onClose: () => void;
  reopenSignal?: number;
}) {
  const { preferences } = useWorkspace();
  const [tabs, setTabs] = useState<TerminalTab[]>(() => [
    { id: crypto.randomUUID(), shell: preferences.defaultShell, number: 1 },
  ]);
  const [activeID, setActiveID] = useState(tabs[0].id);
  const [shell, setShell] = useState<TerminalShell>(preferences.defaultShell);
  const [minimized, setMinimized] = useState(false);
  const [height, setHeight] = useState(340);
  const [bounds, setBounds] = useState({
    left: 0,
    right: 0,
    maxHeight: Math.max(180, window.innerHeight - 80),
  });
  const sequence = useRef(1);
  const drag = useRef<{ y: number; height: number } | null>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const clamp = (value: number) =>
    Math.max(
      Math.min(180, bounds.maxHeight),
      Math.min(value, bounds.maxHeight),
    );

  useEffect(() => {
    setShell(preferences.defaultShell);
  }, [preferences.defaultShell]);
  useEffect(() => {
    setMinimized(false);
  }, [reopenSignal]);
  useLayoutEffect(() => {
    const shellElement = document.querySelector("[data-main-shell]");
    const update = () => {
      const rect = shellElement?.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const left = Math.max(0, Math.min(rect?.left ?? 0, viewportWidth));
      const maxHeight = Math.max(100, window.innerHeight - 80);
      setBounds({
        left,
        right: Math.max(0, viewportWidth - (rect?.right ?? viewportWidth)),
        maxHeight,
      });
      setHeight((value) => Math.min(value, maxHeight));
    };
    const observer = new ResizeObserver(update);
    if (shellElement) observer.observe(shellElement);
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  function addTab() {
    if (tabs.length >= 12) return;
    const tab = { id: crypto.randomUUID(), shell, number: ++sequence.current };
    setTabs((current) => [...current, tab]);
    setActiveID(tab.id);
    setMinimized(false);
  }
  function closeTab(id: string) {
    const index = tabs.findIndex((tab) => tab.id === id);
    const remaining = tabs.filter((tab) => tab.id !== id);
    if (!remaining.length) {
      onClose();
      return;
    }
    setTabs(remaining);
    if (activeID === id)
      setActiveID(remaining[Math.min(index, remaining.length - 1)].id);
  }
  function endResize(event: PointerEvent<HTMLDivElement>) {
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return (
    <Portal>
      <Stack
        as="section"
        aria-label="Project terminal"
        position="fixed"
        bottom="0"
        left={`${bounds.left}px`}
        right={`${bounds.right}px`}
        height={minimized ? "48px" : `${Math.min(height, bounds.maxHeight)}px`}
        gap="0"
        minWidth="0"
        zIndex="30"
        bg={colors.canvas}
        borderTopWidth="1px"
        borderColor={colors.border}
        shadow="0 -1px 0px rgba(128, 128, 128, 0)"
      >
        {!minimized && (
          <Box
            role="separator"
            aria-label="Resize terminal height"
            aria-orientation="horizontal"
            aria-valuemin={Math.min(180, bounds.maxHeight)}
            aria-valuemax={bounds.maxHeight}
            aria-valuenow={Math.round(height)}
            tabIndex={0}
            height="6px"
            flexShrink="0"
            cursor="ns-resize"
            touchAction="none"
            bg={colors.surface}
            _hover={{ bg: colors.accent }}
            _focusVisible={{ bg: colors.accent }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { y: event.clientY, height };
            }}
            onPointerMove={(event) => {
              if (drag.current)
                setHeight(
                  clamp(drag.current.height + drag.current.y - event.clientY),
                );
            }}
            onPointerUp={endResize}
            onPointerCancel={endResize}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
            onKeyDown={(event) => {
              if (["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
                event.preventDefault();
                setHeight(
                  clamp(
                    event.key === "Home"
                      ? 180
                      : event.key === "End"
                        ? bounds.maxHeight
                        : height + (event.key === "ArrowUp" ? 24 : -24),
                  ),
                );
              }
            }}
          />
        )}
        <Flex
          align="center"
          gap="2"
          px="3"
          minHeight="42px"
          flexShrink="0"
          bg={colors.surface}
        >
          <Icon as={FiTerminal} color={colors.accent} flexShrink="0" />
          <Text
            fontSize="sm"
            flexShrink="0"
            display={{ base: "none", md: "block" }}
          >
            Terminal
          </Text>
          <Flex
            ref={tabList}
            role="tablist"
            aria-label="Terminal tabs"
            gap="1"
            overflowX="auto"
            flex="1"
            minWidth="0"
            onKeyDown={(event) => {
              if (
                !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
              )
                return;
              if (!(event.target as HTMLElement).matches('[role="tab"]'))
                return;
              event.preventDefault();
              const current = tabs.findIndex((tab) => tab.id === activeID);
              const index =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? tabs.length - 1
                    : (current +
                        (event.key === "ArrowRight" ? 1 : -1) +
                        tabs.length) %
                      tabs.length;
              setActiveID(tabs[index].id);
              tabList.current
                ?.querySelectorAll<HTMLElement>('[role="tab"]')
                [index]?.focus();
            }}
          >
            {tabs.map((tab) => (
              <Flex
                key={tab.id}
                align="center"
                gap="0"
                flexShrink="0"
                borderRadius="md"
                bg={activeID === tab.id ? colors.surfaceSelected : undefined}
              >
                <Button
                  size="xs"
                  variant="ghost"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={activeID === tab.id}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={activeID === tab.id ? 0 : -1}
                  color={activeID === tab.id ? colors.accent : colors.textMuted}
                  onClick={() => {
                    setActiveID(tab.id);
                    setMinimized(false);
                  }}
                >
                  {label(tab.shell)} {tab.number}
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  aria-label={`Close ${label(tab.shell)} ${tab.number}`}
                  title="Close tab"
                  onClick={() => closeTab(tab.id)}
                >
                  <Icon as={FiX} boxSize="3" />
                </Button>
              </Flex>
            ))}
          </Flex>
          <NSPDropdown
            size="xs"
            width={{ base: "105px", md: "125px" }}
            flexShrink="0"
            aria-label="Shell untuk tab baru"
            value={shell}
            onChange={(event) => setShell(event.target.value as TerminalShell)}
          >
            <option value="powershell">PowerShell</option>
            <option value="cmd">CMD</option>
          </NSPDropdown>
          <Flex gap="0" flexShrink="0">
            <Button
              size="xs"
              variant="ghost"
              title="New terminal tab"
              aria-label="New terminal tab"
              disabled={tabs.length >= 12}
              onClick={addTab}
            >
              <Icon as={FiPlus} />
            </Button>
            <Button
              size="xs"
              variant="ghost"
              title={minimized ? "Restore terminal" : "Minimize terminal"}
              aria-label={minimized ? "Restore terminal" : "Minimize terminal"}
              onClick={() => setMinimized(!minimized)}
            >
              <Icon as={minimized ? FiChevronUp : FiMinus} />
            </Button>
            <Button
              size="xs"
              variant="ghost"
              title="Close all terminals"
              aria-label="Close all terminals"
              onClick={onClose}
            >
              <Icon as={FiX} />
            </Button>
          </Flex>
        </Flex>
        <Box
          flex="1"
          minHeight="0"
          position="relative"
          display={minimized ? "none" : "block"}
        >
          {tabs.map((tab) => (
            <Box
              key={tab.id}
              role="tabpanel"
              id={`panel-${tab.id}`}
              aria-labelledby={`tab-${tab.id}`}
              aria-hidden={activeID !== tab.id}
              position="absolute"
              inset="0"
              visibility={activeID === tab.id ? "visible" : "hidden"}
            >
              <ProjectTerminalSession
                project={project}
                shell={tab.shell}
                tabID={tab.id}
                active={activeID === tab.id && !minimized}
              />
            </Box>
          ))}
        </Box>
      </Stack>
    </Portal>
  );
}
