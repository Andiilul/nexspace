import { useState } from "react";
import { useProjectDetails } from "../pages/ProjectDetailPage";
import type { ProjectTask } from "../../../../../shared/types/project";

export const taskStatuses: { value: ProjectTask["status"]; label: string }[] = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "doing", label: "Doing" },
  { value: "done", label: "Done" },
];

export function usePlanningTasks() {
  const { details, refresh } = useProjectDetails();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const planned = details.tasks.filter((task) => task.status !== "backlog");
  const done = planned.filter((task) => task.status === "done").length;

  async function setStatus(taskID: string, status: ProjectTask["status"]) {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await window.nexspace.projects.setTaskStatus(
        details.project.projectID,
        taskID,
        status,
      );
      await refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Gagal menyimpan task.",
      );
    } finally {
      setSaving(false);
    }
  }

  return {
    project: details.project,
    tasks: details.tasks,
    milestones: details.milestones,
    plannedCount: planned.length,
    done,
    saving,
    error,
    setStatus,
  };
}
