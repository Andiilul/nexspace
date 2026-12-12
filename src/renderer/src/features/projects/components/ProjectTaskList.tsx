import { FiEdit2 } from "react-icons/fi";
import { useProjectForms } from "./ProjectFormsProvider";
import {
  Badge,
  Box,
  Button,
  Checkbox,
  Flex,
  Icon,
  Stack,
  Text,
  type IconProps,
} from "@chakra-ui/react";
import { Link } from "react-router";
import { useRef, useState } from "react";
import { HiCheck, HiOutlineArchive, HiOutlinePlus } from "react-icons/hi";
import { RiProgress2Line } from "react-icons/ri";
import type { ProjectTask } from "../../../../../shared/types/project";
import { colors } from "../../../../../shared/palette";

export interface ProjectTaskListProps {
  task: ProjectTask;
  saving?: boolean;
  checkboxSize?: string;
  checkboxIconSize?: IconProps["size"];
  showView?: boolean;
  highlighted?: boolean;
  onStatusChange?: (
    taskID: string,
    status: ProjectTask["status"],
  ) => Promise<void> | void;
}

type Status = ProjectTask["status"];

const statusUI = {
  backlog: {
    label: "Backlog",
    color: colors.textMuted,
    bg: colors.surfaceRaised,
    icon: HiOutlineArchive,
  },
  todo: {
    label: "Todo",
    color: colors.neutral,
    bg: colors.neutralSoft,
    icon: HiOutlinePlus,
  },
  doing: {
    label: "Doing",
    color: colors.warning,
    bg: colors.warningSoft,
    icon: RiProgress2Line,
  },
  done: {
    label: "Done",
    color: colors.success,
    bg: colors.successSoft,
    icon: HiCheck,
  },
} satisfies Record<
  Status,
  { label: string; color: string; bg: string; icon: typeof HiCheck }
>;

const nextStatus: Record<Status, Status> = {
  backlog: "todo",
  todo: "doing",
  doing: "done",
  done: "todo",
};

// Controlled checkbox with an icon for each status. Swap the icons in statusUI.
export function TaskCheckbox({
  status,
  disabled,
  label,
  onAdvance,
}: {
  status: Status;
  disabled?: boolean;
  label: string;
  onAdvance: () => void;
  controlSize?: string;
  iconSize?: IconProps["size"];
}) {
  const appearance = statusUI[status];
  const StatusIcon = appearance.icon;
  return (
    <Checkbox.Root
      checked={
        status === "done" ? true : status === "doing" ? "indeterminate" : false
      }
      disabled={disabled}
      onCheckedChange={onAdvance}
      flexShrink="0"
      height={"6"}
      width={"6"}
      title={`${appearance.label} → ${statusUI[nextStatus[status]].label}`}
    >
      <Checkbox.HiddenInput
        aria-label={`${label}: ${appearance.label}. Change to ${statusUI[nextStatus[status]].label}`}
      />
      <Checkbox.Control
        width={"6"}
        height={"6"}
        borderRadius="lg"
        cursor={disabled ? "not-allowed" : "pointer"}
        bg={appearance.bg}
        borderColor={appearance.color}
        color={appearance.color}
        _checked={{
          bg: appearance.bg,
          borderColor: appearance.color,
          color: appearance.color,
        }}
        _indeterminate={{
          bg: appearance.bg,
          borderColor: appearance.color,
          color: appearance.color,
        }}
        _hover={{ opacity: 0.8 }}
        _disabled={{ opacity: 0.45 }}
      >
        <Icon size={"sm"}>
          <StatusIcon />
        </Icon>
      </Checkbox.Control>
    </Checkbox.Root>
  );
}

function formatDate(value: string, includeTime = false) {
  const date = new Date(includeTime ? value : `${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(includeTime ? ({ hour: "2-digit", minute: "2-digit" } as const) : {}),
  }).format(date);
}

export function ProjectTaskList({
  task,
  saving = false,
  onStatusChange,
  checkboxSize = "6",
  checkboxIconSize = "sm",
  showView = true,
  highlighted = false,
}: ProjectTaskListProps) {
  const forms = useProjectForms();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const appearance = statusUI[task.status];

  async function advanceStatus() {
    if (!onStatusChange || busy.current || saving) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      await onStatusChange(task.taskID, nextStatus[task.status]);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Gagal menyimpan status task.",
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <Box
      width="full"
      height={"auto"}
      borderWidth="1px"
      borderColor={highlighted ? colors.accent : colors.borderMuted}
      borderRadius="lg"
      p={{ base: "3", md: "4" }}
      bg={highlighted ? colors.accentSoft : colors.surface}
    >
      <Flex
        gap="4"
        align="center"
        justify="space-between"
        width="full"
        minWidth="0"
        aria-busy={pending || saving}
      >
        <Stack gap="2" flex="1" minWidth="0">
          <Flex gap="2" align="center" wrap="wrap">
            <Text
              color={
                task.status === "done" ? colors.textMuted : colors.textAccent
              }
              fontSize="sm"
              fontWeight="medium"
              textDecoration={task.status === "done" ? "line-through" : "none"}
              overflowWrap="anywhere"
            >
              {task.name}
            </Text>
            <Badge
              size="sm"
              borderRadius="full"
              px="2"
              bg={appearance.bg}
              color={appearance.color}
            >
              {appearance.label}
            </Badge>
          </Flex>
          {task.description && (
            <Text
              color={colors.textSecondary}
              fontSize="xs"
              lineHeight="1.7"
              overflowWrap="anywhere"
            >
              {task.description}
            </Text>
          )}
          <Flex
            gap="3"
            wrap="wrap"
            color={colors.textSubtle}
            fontSize="11px"
            lineHeight="1.6"
          >
            <Text>Updated {formatDate(task.updatedAt, true)}</Text>
            <Text>
              Deadline: {task.dueDate ? formatDate(task.dueDate) : "Tidak ada"}
            </Text>
          </Flex>
          {error && (
            <Text role="alert" fontSize="xs" color={colors.warning}>
              {error}
            </Text>
          )}
        </Stack>
        <Flex
          gap="2"
          align="center"
          flexShrink="0"
          direction={{ base: "column", sm: "row" }}
        >
          {forms && (
            <Button
              variant="ghost"
              size="xs"
              aria-label={`Edit task ${task.name}`}
              title="Edit task"
              disabled={saving || pending}
              onClick={() => forms.task(task)}
            >
              <FiEdit2 />
            </Button>
          )}
          {showView && (
            <Button asChild variant="ghost" size="xs" color={colors.textMuted}>
              <Link
                to={`/projects/${encodeURIComponent(task.projectID)}/tasks?task=${encodeURIComponent(task.taskID)}`}
                aria-label={`View task ${task.name}`}
              >
                View ↗
              </Link>
            </Button>
          )}
          <TaskCheckbox
            status={task.status}
            label={task.name}
            disabled={saving || pending || !onStatusChange}
            onAdvance={() => void advanceStatus()}
            controlSize={checkboxSize}
            iconSize={checkboxIconSize}
          />
        </Flex>
      </Flex>
    </Box>
  );
}
