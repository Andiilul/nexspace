import type { Project } from "../../../../../shared/types/project";
import { useRef, useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { useWorkspace } from "../../../app/workspace";
import SourceControlPanel from "../components/SourceControlPanel";
import {
  Box,
  Button,
  Flex,
  Heading,
  Separator,
  Stack,
  Text,
  type StackProps,
} from "@chakra-ui/react";
import { Link } from "react-router";
import { useProjectDetails } from "./ProjectDetailPage";
import { colors } from "../../../../../shared/palette";
import { NSPProgress } from "../../../components/ui/NSPProgress";
import RichText from "../../../components/ui/RichText";

const statusLabels = {
  planning: "Planning",
  in_progress: "In progress",
  completed: "Completed",
  approved: "Approved",
  archived: "Archived",
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
}

function Panel(props: StackProps) {
  return (
    <Stack
      gap="5"
      p={{ base: "4", md: "6" }}
      borderWidth="1px"
      borderColor={colors.border}
      bg={colors.surface}
      borderRadius="lg"
      minWidth="0"
      {...props}
    />
  );
}

function SectionLink({ to, children }: { to: string; children: string }) {
  return (
    <Box
      asChild
      color={colors.accent}
      fontSize="xs"
      fontWeight="medium"
      flexShrink="0"
      _hover={{ textDecoration: "underline" }}
    >
      <Link to={to}>{children} ↗</Link>
    </Box>
  );
}

export default function ProjectOverviewPage() {
  const { details, refresh } = useProjectDetails();
  const { refreshProjects } = useWorkspace();
  const [statusSaving, setStatusSaving] = useState(false);
  const [statusError, setStatusError] = useState("");
  const statusBusy = useRef(false);
  async function changeStatus(status: Project["status"]) {
    if (statusBusy.current || status === details.project.status) return;
    statusBusy.current = true;
    setStatusSaving(true);
    setStatusError("");
    try {
      await window.nexspace.projects.update(details.project.projectID, {
        status,
      });
      await refresh();
      await refreshProjects(true);
    } catch (error) {
      setStatusError(
        error instanceof Error
          ? error.message
          : "Unable to update project status.",
      );
    } finally {
      statusBusy.current = false;
      setStatusSaving(false);
    }
  }
  const { project } = details;
  const base = `/projects/${encodeURIComponent(project.projectID)}`;
  const planned = details.tasks.filter((task) => task.status !== "backlog");
  const done = planned.filter((task) => task.status === "done").length;
  const doing = planned.filter((task) => task.status === "doing").length;
  const todo = planned.filter((task) => task.status === "todo").length;
  const percent = planned.length
    ? Math.round((done / planned.length) * 100)
    : 0;
  const notes = [...details.notes]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);
  const activeTasks = planned.filter((task) => task.status === "doing");
  const nextTasks = activeTasks.length
    ? activeTasks.slice(0, 3)
    : planned.filter((task) => task.status === "todo").slice(0, 3);

  return (
    <Stack gap="6" width="full">
      <Stack gap="3">
        <Flex gap="3" align="center" justify="space-between" wrap="wrap">
          <Text
            fontSize="xs"
            fontWeight="bold"
            letterSpacing="0.12em"
            color={colors.accent}
          >
            OVERVIEW
          </Text>
          <Button asChild size="sm" variant="outline">
            <Link to={`${base}/settings`} aria-label="Edit project">
              <FiEdit2 />
              Edit project
            </Link>
          </Button>
        </Flex>
        <Heading
          as="h2"
          fontSize={{ base: "3xl", md: "4xl" }}
          fontWeight="medium"
          color={colors.text}
        >
          {project.name || "Belum ada nama project."}
        </Heading>
        <Text color={colors.textSecondary} maxWidth="75ch" lineHeight="1.8">
          {project.description || "Belum ada deskripsi project."}
        </Text>
        <Flex
          role="group"
          aria-label="Project status"
          gap="2"
          wrap="wrap"
          aria-busy={statusSaving}
        >
          {(Object.keys(statusLabels) as Project["status"][]).map((status) => (
            <Button
              key={status}
              size="xs"
              variant="outline"
              aria-pressed={project.status === status}
              disabled={statusSaving}
              bg={project.status === status ? colors.accentSoft : "transparent"}
              color={
                project.status === status ? colors.accent : colors.textMuted
              }
              borderColor={
                project.status === status ? colors.accent : colors.border
              }
              onClick={() => void changeStatus(status)}
            >
              {statusLabels[status]}
            </Button>
          ))}
        </Flex>
        {statusSaving && (
          <Text role="status" fontSize="xs" color={colors.textMuted}>
            Saving status...
          </Text>
        )}
        {statusError && (
          <Text role="alert" fontSize="sm" color={colors.error}>
            {statusError}
          </Text>
        )}
        <Flex gap="4" wrap="wrap" fontSize="xs" color={colors.textMuted}>
          <Text>Created {formatDate(project.createdAt)}</Text>
          <Text>Updated {formatDate(project.updatedAt)}</Text>
        </Flex>
      </Stack>

      <SectionLink to={`${base}/directory`}>Open directory</SectionLink>
      <SourceControlPanel project={project} compact />

      <Separator borderColor={colors.border} />

      <Flex gap="6" direction={{ base: "column", xl: "row" }} align="stretch">
        <Panel flex={{ xl: "1" }}>
          <Flex gap="3" align="center" justify="space-between" wrap="wrap">
            <Heading
              as="h3"
              fontSize="sm"
              fontWeight="medium"
              color={colors.textAccent}
            >
              Recent Notes
            </Heading>
            <SectionLink to={`${base}/progress-notes`}>
              View all notes
            </SectionLink>
          </Flex>
          <Separator borderColor={colors.border} />
          {notes.length ? (
            <Stack gap="5">
              {notes.map((note, index) => (
                <Stack key={note.noteID} gap="3" as="article">
                  {index > 0 && <Separator borderColor={colors.borderMuted} />}
                  <Text fontSize="xs" color={colors.textMuted} asChild>
                    <time dateTime={note.createdAt}>
                      {formatDate(note.createdAt)}
                    </time>
                  </Text>
                  <Heading as="h4" fontSize="md" fontWeight="medium">
                    {note.title}
                  </Heading>
                  <Box
                    data-selectable
                    fontSize="sm"
                    color={colors.textSecondary}
                    lineHeight="1.8"
                    maxHeight="112px"
                    overflow="hidden"
                    display="flex" flexDirection="column" gap="8px"
                    css={{
                      "& ul": { listStyleType: "disc", paddingLeft: "20px" },
                      "& ol": { listStyleType: "decimal", paddingLeft: "20px" },
                      "& strong": { color: colors.text },
                    }}
                  >
                    <RichText content={note.content} />
                  </Box>
                </Stack>
              ))}
            </Stack>
          ) : (
            <Stack gap="2" py="6">
              <Text fontSize="sm" color={colors.textSecondary}>
                No notes yet.
              </Text>
              <Text fontSize="xs" color={colors.textMuted}>
                Your next-session reminders will appear here.
              </Text>
            </Stack>
          )}
        </Panel>

        <Stack gap="6" flex={{ xl: "1.25" }} minWidth="0">
          <Panel>
            <Flex gap="4" justify="space-between" align="center">
              <Stack gap="1">
                <Heading
                  as="h3"
                  fontSize="sm"
                  fontWeight="medium"
                  color={colors.textAccent}
                >
                  Progress
                </Heading>
                <Text fontSize="xs" color={colors.textMuted}>
                  {done} of {planned.length} planned tasks complete
                </Text>
              </Stack>
              <Text
                fontSize="3xl"
                fontWeight="semibold"
                color={colors.accent}
                fontVariantNumeric="tabular-nums"
              >
                {percent}%
              </Text>
            </Flex>
            <NSPProgress
              done={done}
              inProgress={doing}
              incomplete={todo}
              width="full"
              height="8px"
            />
            <Text fontSize="xs" color={colors.textMuted}>
              {planned.length
                ? "Backlog tasks do not count toward progress."
                : "No planned tasks yet. Start with a small plan."}
            </Text>
          </Panel>

          <Panel flex="1">
            <Flex gap="3" align="center" justify="space-between" wrap="wrap">
              <Heading
                as="h3"
                fontSize="sm"
                fontWeight="medium"
                color={colors.textAccent}
              >
                {activeTasks.length ? "In Progress" : "Up Next"}
              </Heading>
              <SectionLink to={`${base}/planning/kanban`}>
                Open board
              </SectionLink>
            </Flex>
            <Separator borderColor={colors.border} />
            {nextTasks.length ? (
              <Stack gap="4">
                {nextTasks.map((task) => (
                  <Flex key={task.taskID} gap="3" align="flex-start">
                    <Box
                      width="8px"
                      height="8px"
                      flexShrink="0"
                      borderRadius="full"
                      alignSelf="center"
                      bg={
                        task.status === "doing"
                          ? colors.blue
                          : colors.borderStrong
                      }
                    />
                    <Stack gap="1" minWidth="0">
                      <Text fontSize="sm" color={colors.text}>
                        {task.name}
                      </Text>
                      <Text fontSize="xs" color={colors.textMuted}>
                        {details.milestones.find(
                          (item) => item.milestoneID === task.milestoneID,
                        )?.name ?? "Without milestone"}
                        {task.dueDate
                          ? ` · Due ${formatDate(`${task.dueDate}T12:00:00`)}`
                          : ""}
                      </Text>
                    </Stack>
                  </Flex>
                ))}
              </Stack>
            ) : (
              <Text fontSize="sm" color={colors.textMuted}>
                {planned.length
                  ? "All planned tasks are done. Take a moment to review your work."
                  : "No tasks planned yet."}
              </Text>
            )}
          </Panel>
        </Stack>
      </Flex>

      <Flex gap="8" wrap="wrap" py="2">
        {[
          ["Milestones", details.milestones.length],
          ["Tasks", details.tasks.length],
          ["Progress Notes", details.notes.length],
          ["Canvases", details.canvases.length],
        ].map(([label, value]) => (
          <Stack key={label} gap="1" flex="1" minWidth="120px">
            <Text fontSize="xs" color={colors.textMuted}>
              {label}
            </Text>
            <Text
              fontSize="2xl"
              fontWeight="semibold"
              fontVariantNumeric="tabular-nums"
            >
              {value}
            </Text>
          </Stack>
        ))}
      </Flex>
    </Stack>
  );
}
