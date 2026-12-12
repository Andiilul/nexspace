import { useProjectForms } from "../components/ProjectFormsProvider";
import { Box, Button, Heading, Stack, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import type { ProjectTask } from "../../../../../shared/types/project";
import { colors } from "../../../../../shared/palette";
import { ProjectTaskList } from "../components/ProjectTaskList";

export default function ProjectTasksPage() {
  const forms = useProjectForms();
  const revision = forms?.revision ?? 0;
  const { projectId } = useParams();
  const [params] = useSearchParams();
  const selectedID = params.get("task");
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    async function loadTasks() {
      try {
        if (!projectId) throw new Error("ID project tidak tersedia.");
        const items = await window.nexspace.projects.tasks.list(projectId);
        if (active) setTasks(items);
      } catch (error) {
        if (active)
          setError(
            error instanceof Error ? error.message : "Gagal membaca task.",
          );
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadTasks();
    return () => {
      active = false;
    };
  }, [projectId, retry, revision]);

  useEffect(() => {
    if (loading || !selectedID) return;
    const element = document.getElementById(`task-${selectedID}`);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: "center" });
  }, [selectedID, loading]);

  async function changeStatus(taskID: string, status: ProjectTask["status"]) {
    if (!projectId) throw new Error("ID project tidak tersedia.");
    const updated = await window.nexspace.projects.tasks.update(
      projectId,
      taskID,
      { status },
    );
    setTasks((current) =>
      current.map((task) => (task.taskID === updated.taskID ? updated : task)),
    );
  }

  if (loading) return <Text role="status">Loading tasks…</Text>;
  if (error)
    return (
      <Stack gap="3">
        <Text role="alert">{error}</Text>
        <Button
          alignSelf="flex-start"
          onClick={() => setRetry((value) => value + 1)}
        >
          Try again
        </Button>
      </Stack>
    );

  return (
    <Stack gap="6" width="full">
      <Stack gap="2">
        <Heading as="h2" fontSize="2xl">
          Tasks
        </Heading>
        <Button alignSelf="flex-start" size="sm" onClick={() => forms?.task()}>
          + Add task
        </Button>
        <Text fontSize="sm" color={colors.textMuted}>
          All {tasks.length} tasks in this project, including backlog and tasks
          without a milestone.
        </Text>
      </Stack>
      {selectedID && !tasks.some((task) => task.taskID === selectedID) && (
        <Text role="status" color={colors.warning}>
          Task yang dipilih tidak ditemukan.
        </Text>
      )}
      <Stack gap="2">
        {tasks.map((task) => (
          <Box
            key={task.taskID}
            id={`task-${task.taskID}`}
            tabIndex={-1}
            borderRadius="lg"
          >
            <ProjectTaskList
              task={task}
              showView={false}
              highlighted={task.taskID === selectedID}
              onStatusChange={changeStatus}
            />
          </Box>
        ))}
        {!tasks.length && (
          <Text color={colors.textMuted}>Belum ada task pada project ini.</Text>
        )}
      </Stack>
    </Stack>
  );
}
