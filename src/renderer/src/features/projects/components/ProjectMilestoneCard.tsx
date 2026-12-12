import { FiEdit2 } from "react-icons/fi";
import { useProjectForms } from "./ProjectFormsProvider";
import { Box, Button, Flex, Text, type ButtonProps } from "@chakra-ui/react";
import type {
  ProjectMilestone,
  ProjectTask,
} from "../../../../../shared/types/project";
import { colors } from "../../../../../shared/palette";

export type ProjectMilestoneCardProps = Omit<
  ButtonProps,
  "children" | "onClick"
> & {
  // Satu card menerima satu milestone, bukan array milestones.
  milestone: ProjectMilestone;
  // Boleh kirim seluruh task project; difilter berdasarkan milestone dan project.
  tasks?: ProjectTask[];
  selected?: boolean;
  onOpen?: (milestone: ProjectMilestone) => void;
};

export const milestoneStatusLabels = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
} satisfies Record<ProjectMilestone["status"], string>;

export const milestoneStatusColors = {
  not_started: { bg: colors.neutralSoft, color: colors.neutral },
  in_progress: { bg: colors.warningSoft, color: colors.warning },
  completed: { bg: colors.successSoft, color: colors.success },
} satisfies Record<ProjectMilestone["status"], { bg: string; color: string }>;

export default function ProjectMilestoneCard({
  milestone,
  tasks = [],
  selected,
  onOpen,
  type = "button",
  ...props
}: ProjectMilestoneCardProps) {
  const forms = useProjectForms();
  const milestoneTasks = tasks.filter(
    (task) =>
      task.projectID === milestone.projectID &&
      task.milestoneID === milestone.milestoneID,
  );
  const done = milestoneTasks.filter((task) => task.status === "done").length;
  const inProgress = milestoneTasks.filter(
    (task) => task.status === "doing",
  ).length;
  const incomplete = milestoneTasks.filter(
    (task) => task.status === "todo",
  ).length;
  const backlog = milestoneTasks.filter(
    (task) => task.status === "backlog",
  ).length;
  const total = done + inProgress + incomplete;
  const percentage = total ? Math.round((done / total) * 100) : 0;

  const complete = total > 0 && done === total;
  const progressLabel = complete
    ? "Target tercapai"
    : inProgress > 0 || done > 0
      ? "Sedang dikerjakan"
      : total > 0
        ? "Belum dimulai"
        : "Belum ada task terencana";
  const dueDate = milestone.dueDate
    ? new Date(`${milestone.dueDate}T12:00:00`)
    : null;
  const target =
    dueDate && !Number.isNaN(dueDate.getTime())
      ? new Intl.DateTimeFormat("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(dueDate)
      : "Tanpa tenggat";

  return (
    <Box position="relative" width="full" height="full">
      <Button
        type={type}
        aria-pressed={selected}
        aria-label={`${milestone.name}, ${percentage}% complete`}
        onClick={() => onOpen?.(milestone)}
        variant={selected ? "outline" : "subtle"}
        bgColor={selected ? colors.accentSoft : colors.surface}
        borderColor={selected ? colors.accent : colors.border}
        borderWidth="1px"
        borderRadius="10px"
        color={colors.text}
        width="full"
        height="full"
        padding="5"
        whiteSpace="normal"
        {...props}
      >
        <Flex as="span" direction="column" gap="4" width="full" minWidth="0">
          <Flex as="span" justify="space-between" gap="3">
            <Text
              as="span"
              color={colors.accent}
              fontSize="xl"
              fontWeight="medium"
              fontVariantNumeric="tabular-nums"
            >
              {complete ? "✓" : String(milestone.order + 1).padStart(2, "0")}
            </Text>
            <Text
              as="span"
              color={colors.textMuted}
              fontSize="11px"
              textAlign="right"
              paddingRight="6"
            >
              {milestone.dueDate ? (
                <time dateTime={milestone.dueDate}>{target}</time>
              ) : (
                target
              )}
            </Text>
          </Flex>

          <Flex
            width={"full"}
            as="span"
            direction="column"
            gap="2"
            alignItems="flex-start"
          >
            <Text
              as="span"
              fontSize="md"
              fontWeight="semibold"
              lineHeight="1.5"
              overflowWrap="anywhere"
            >
              {milestone.name}
            </Text>
            <Text
              as="span"
              fontSize="xs"
              color={colors.textMuted}
              lineHeight="1.7"
              minHeight={{ base: "auto", md: "65px" }}
              overflowWrap="anywhere"
            >
              {milestone.description || "Belum ada deskripsi milestone."}
            </Text>
          </Flex>

          <Flex as="span" direction="column" gap="3">
            <Box
              as="span"
              display="block"
              height="6px"
              width="full"
              bg={colors.border}
              borderRadius="full"
              overflow="hidden"
              role="progressbar"
              aria-label={`Progress ${milestone.name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percentage}
              aria-valuetext={`${done} dari ${total} task terencana selesai`}
            >
              <Box
                as="span"
                display="block"
                height="full"
                width={`${percentage}%`}
                bg={colors.accent}
                transition="width 150ms ease"
              />
            </Box>
            <Flex
              as="span"
              gap="2"
              justify="space-between"
              align="center"
              wrap="wrap"
              color={colors.textMuted}
              fontSize="11px"
              lineHeight="1.6"
            >
              <Text as="span">
                {done}/{total} task selesai
              </Text>
              <Text
                as="span"
                color={complete ? colors.accent : colors.textMuted}
              >
                {progressLabel}
              </Text>
            </Flex>
            {backlog > 0 && (
              <Text as="span" fontSize="11px" color={colors.textSubtle}>
                +{backlog} backlog · belum dihitung dalam progress
              </Text>
            )}
          </Flex>
        </Flex>
      </Button>
      {forms && (
        <Button
          position="absolute"
          top="2"
          right="2"
          size="xs"
          variant="ghost"
          aria-label={`Edit milestone ${milestone.name}`}
          title="Edit milestone"
          disabled={props.disabled}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            forms.milestone(milestone);
          }}
        >
          <FiEdit2 />
        </Button>
      )}
    </Box>
  );
}
