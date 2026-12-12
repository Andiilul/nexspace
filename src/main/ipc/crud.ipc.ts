import { ipcMain } from "electron";
import { getProjectById } from "../services/service";
import {
  createProject,
  updateProject,
  deleteProject,
} from "../services/project.service";
import {
  getMilestones,
  getMilestoneById,
  createMilestone,
  updateMilestone,
  deleteMilestone,
} from "../services/milestone.service";
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  moveTask,
} from "../services/task.service";
import { assertID } from "../services/validation";
import type {
  CreateProjectInput,
  UpdateProjectInput,
  CreateMilestoneInput,
  UpdateMilestoneInput,
  CreateTaskInput,
  UpdateTaskInput,
  FetchTasksParams,
  MoveTaskInput,
} from "../../shared/types/project";

export function registerCrudIpc(): void {
  ipcMain.handle("projects:get", (_event, projectID: string) => {
    assertID(projectID);
    return getProjectById(projectID);
  });
  ipcMain.handle("projects:create", (_event, input: CreateProjectInput) =>
    createProject(input),
  );
  ipcMain.handle(
    "projects:update",
    (_event, projectID: string, patch: UpdateProjectInput) =>
      updateProject(projectID, patch),
  );
  ipcMain.handle("projects:delete", (_event, projectID: string) =>
    deleteProject(projectID),
  );

  ipcMain.handle("milestones:list", (_event, projectID: string) =>
    getMilestones(projectID),
  );
  ipcMain.handle(
    "milestones:get",
    (_event, projectID: string, milestoneID: string) =>
      getMilestoneById(projectID, milestoneID),
  );
  ipcMain.handle("milestones:create", (_event, input: CreateMilestoneInput) =>
    createMilestone(input),
  );
  ipcMain.handle(
    "milestones:update",
    (
      _event,
      projectID: string,
      milestoneID: string,
      patch: UpdateMilestoneInput,
    ) => updateMilestone(projectID, milestoneID, patch),
  );
  ipcMain.handle(
    "milestones:delete",
    (_event, projectID: string, milestoneID: string) =>
      deleteMilestone(projectID, milestoneID),
  );

  ipcMain.handle(
    "tasks:list",
    (_event, projectID: string, params?: FetchTasksParams) =>
      getTasks(projectID, params),
  );
  ipcMain.handle(
    "tasks:move",
    (_event, projectID: string, taskID: string, input: MoveTaskInput) =>
      moveTask(projectID, taskID, input),
  );
  ipcMain.handle("tasks:get", (_event, projectID: string, taskID: string) =>
    getTaskById(projectID, taskID),
  );
  ipcMain.handle("tasks:create", (_event, input: CreateTaskInput) =>
    createTask(input),
  );
  ipcMain.handle(
    "tasks:update",
    (_event, projectID: string, taskID: string, patch: UpdateTaskInput) =>
      updateTask(projectID, taskID, patch),
  );
  ipcMain.handle("tasks:delete", (_event, projectID: string, taskID: string) =>
    deleteTask(projectID, taskID),
  );
}
