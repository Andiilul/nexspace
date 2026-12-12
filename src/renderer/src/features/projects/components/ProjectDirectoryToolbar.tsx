import { NSPTooltip } from "../../../components/ui/NSPTooltip";
import {
  Box,
  Button,
  Flex,
  Icon,
  Menu,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useEffect, useId, useState } from "react";
import type { IconType } from "react-icons";
import {
  FiArrowDown,
  FiArrowRight,
  FiArrowUp,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiChevronUp,
  FiCode,
  FiFigma,
  FiFolder,
  FiMove,
  FiTerminal,
} from "react-icons/fi";
import { SiNotion } from "react-icons/si";
import type { Project } from "../../../../../shared/types/project";
import type { DirectoryAction } from "../../../../../shared/types/directory";
import { colors } from "../../../../../shared/palette";

type Position = "top" | "bottom" | "right";
const storageKey = "nexspace.directory.toolbar-position";

function ToolButton({
  label,
  icon,
  disabled,
  onClick,
  placement,
}: {
  label: string;
  icon: IconType;
  disabled?: boolean;
  onClick?: () => void;
  placement: "left" | "top" | "bottom";
}) {
  return (
    <NSPTooltip content={label} positioning={{ placement }}>
      <Box
        as="span"
        display="inline-flex"
        tabIndex={disabled ? 0 : undefined}
        aria-label={disabled ? label : undefined}
      >
        <Button
          variant="ghost"
          width="10"
          height="10"
          minWidth="10"
          p="0"
          borderRadius="lg"
          color={colors.textSecondary}
          _hover={{ bg: colors.surfaceHover, color: colors.accent }}
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
        >
          <Icon as={icon} boxSize="5" />
        </Button>
      </Box>
    </NSPTooltip>
  );
}

export default function ProjectDirectoryToolbar({
  project,
  available = Boolean(project.localdir),
  onOpenTerminal,
}: {
  project: Project;
  available?: boolean;
  onOpenTerminal: () => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [position, setPosition] = useState<Position>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved === "top" || saved === "bottom" ? saved : "right";
    } catch {
      return "right";
    }
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const actionsID = useId();
  const vertical = position === "right";
  const placement = vertical ? "left" : position === "top" ? "bottom" : "top";
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, position);
    } catch {
      /* Preferences are optional. */
    }
  }, [position]);

  async function launch(action: DirectoryAction | "terminal") {
    setError("");
    setPending(true);
    try {
      if (action === "terminal") onOpenTerminal();
      else await window.nexspace.directory.launch(project.projectID, action);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Gagal membuka aplikasi.",
      );
    } finally {
      setPending(false);
    }
  }
  const actions = [
    { id: "terminal", label: "Open terminal — Nexspace", icon: FiTerminal },
    { id: "vscode", label: "Open in VS Code", icon: FiCode },
    { id: "explorer", label: "Open in Explorer", icon: FiFolder },
  ] as const;
  const collapseIcon = vertical
    ? expanded
      ? FiChevronDown
      : FiChevronUp
    : expanded
      ? FiChevronRight
      : FiChevronLeft;

  return (
    <Stack
      position="fixed"
      right={{ base: "2", md: "4" }}
      top={position === "top" ? "80px" : undefined}
      bottom={
        position === "right" ? "45%" : position === "bottom" ? "4" : undefined
      }
      align="flex-end"
      gap="2"
      zIndex="20"
      maxWidth="calc(100vw - 24px)"
    >
      <Flex
        direction={vertical ? "column" : "row"}
        gap="1"
        p="1"
        bg={colors.surface}
        borderColor={colors.border}
        borderWidth="1px"
        borderRadius="xl"
        shadow="md"
        align="center"
        maxWidth="full"
        maxHeight="calc(100dvh - 100px)"
        overflow="auto"
      >
        {expanded && (
          <>
            <Flex
              id={actionsID}
              direction={vertical ? "column" : "row"}
              gap="1"
            >
              {actions.map((action) => (
                <ToolButton
                  key={action.id}
                  placement={placement}
                  icon={action.icon}
                  label={
                    available
                      ? action.label
                      : `${action.label} — hubungkan folder terlebih dahulu`
                  }
                  disabled={!available || pending}
                  onClick={() => void launch(action.id)}
                />
              ))}
              <ToolButton
                icon={FiFigma}
                label="Figma — Coming soon"
                placement={placement}
                disabled
              />
              <ToolButton
                icon={SiNotion}
                label="Notion — Coming soon"
                placement={placement}
                disabled
              />
            </Flex>
            <Box
              flexShrink="0"
              bg={colors.border}
              width={vertical ? "6" : "1px"}
              height={vertical ? "1px" : "6"}
            />
            <Menu.Root positioning={{ placement }}>
              <NSPTooltip
                content="Atur posisi toolbar"
                positioning={{ placement }}
              >
                <Menu.Trigger asChild>
                  <Button
                    variant="ghost"
                    width="10"
                    height="10"
                    minWidth="10"
                    p="0"
                    borderRadius="lg"
                    color={colors.textMuted}
                    aria-label="Atur posisi toolbar"
                  >
                    <Icon as={FiMove} boxSize="4" />
                  </Button>
                </Menu.Trigger>
              </NSPTooltip>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content
                    minWidth="160px"
                    bg={colors.surface}
                    color={colors.text}
                    borderColor={colors.border}
                  >
                    {(
                      [
                        { value: "top", label: "Atas", icon: FiArrowUp },
                        { value: "bottom", label: "Bawah", icon: FiArrowDown },
                        { value: "right", label: "Kanan", icon: FiArrowRight },
                      ] as const
                    ).map((item) => (
                      <Menu.Item
                        key={item.value}
                        value={item.value}
                        gap="3"
                        bg={
                          position === item.value
                            ? colors.surfaceSelected
                            : undefined
                        }
                        color={
                          position === item.value
                            ? colors.accent
                            : colors.textSecondary
                        }
                        onSelect={() => setPosition(item.value)}
                      >
                        <Icon as={item.icon} />
                        {item.label}
                      </Menu.Item>
                    ))}
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </>
        )}
        <NSPTooltip
          content={expanded ? "Minimize toolbar" : "Open toolbar"}
          positioning={{ placement }}
        >
          <Button
            variant="ghost"
            width="10"
            height="10"
            minWidth="10"
            p="0"
            borderRadius="lg"
            color={colors.accent}
            aria-label={
              expanded ? "Minimize directory toolbar" : "Open directory toolbar"
            }
            aria-expanded={expanded}
            aria-controls={expanded ? actionsID : undefined}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon as={collapseIcon} boxSize="5" />
          </Button>
        </NSPTooltip>
      </Flex>
      {error && (
        <Text
          role="alert"
          fontSize="xs"
          bg={colors.surface}
          color={colors.warning}
          p="3"
          borderRadius="md"
          maxWidth="280px"
        >
          {error}
        </Text>
      )}
    </Stack>
  );
}
