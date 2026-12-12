import type { ProjectTask } from "../../../../../shared/types/project";

export function tasksInColumn(
  tasks: ProjectTask[],
  status: ProjectTask["status"],
) {
  return tasks
    .filter((task) => task.status === status)
    .sort(
      (a, b) =>
        a.order - b.order ||
        a.createdAt.localeCompare(b.createdAt) ||
        a.taskID.localeCompare(b.taskID),
    );
}

// Keep hidden tasks in their relative order when the milestone filter is active.
export function previewTaskMove(
  tasks: ProjectTask[],
  taskID: string,
  status: ProjectTask["status"],
  beforeTaskID: string | null,
) {
  const task = tasks.find((item) => item.taskID === taskID);
  if (!task) return tasks;
  const target = tasksInColumn(tasks, status).filter(
    (item) => item.taskID !== taskID,
  );
  const index =
    beforeTaskID === null
      ? target.length
      : target.findIndex((item) => item.taskID === beforeTaskID);
  if (index < 0) return tasks;
  target.splice(index, 0, { ...task, status });
  const replacements = new Map(
    target.map((item, order) => [item.taskID, { ...item, order }]),
  );
  if (task.status !== status) {
    tasksInColumn(tasks, task.status)
      .filter((item) => item.taskID !== taskID)
      .forEach((item, order) =>
        replacements.set(item.taskID, { ...item, order }),
      );
  }
  return tasks.map((item) => replacements.get(item.taskID) ?? item);
}
