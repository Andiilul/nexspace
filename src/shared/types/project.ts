export interface Project {
  projectID: string;
  name: string;
  description: string;
  github: string | null;
  figma: string | null;
  notion: string | null;
  localdir: string | null;
  status: "planning" | "in_progress" | "completed" | "approved" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface FetchProjectsParams {
  // Cari sebagian nama; spasi di awal/akhir diabaikan.
  search?: string;
  status?: Project["status"];
}

// Hasil mengambil project sesuai filter. Array kosong jika tidak ada kecocokan.
export type FetchProjectsResponse = Project[];

// Parameter dan hasil mengambil satu project berdasarkan ID.
export type FetchProjectByIdParams = Pick<Project, "projectID">;
export type FetchProjectByIdResponse = Project | null;

export interface ProjectMilestone {
  order: number;
  milestoneID: string;
  projectID: string;
  name: string;
  description: string;
  dueDate: string | null;
  status: "not_started" | "in_progress" | "completed";
  createdAt: string;
  updatedAt: string;
}
export interface ProjectTask {
  order: number;
  taskID: string;
  projectID: string;
  milestoneID: string | null;
  name: string;
  description: string;
  dueDate: string | null;
  status: "backlog" | "todo" | "doing" | "done";
  createdAt: string;
  updatedAt: string;
}
export interface ProjectNote {
  noteID: string;
  projectID: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}
export interface ProjectCanvas {
  background: string;
  canvasID: string;
  projectID: string;
  name: string;
  nodes: string;
  edges: string;
  viewport: string;
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
}
export interface ProjectDetails {
  project: Project;
  milestones: ProjectMilestone[];
  tasks: ProjectTask[];
  notes: ProjectNote[];
  canvases: ProjectCanvas[];
}
export type SaveProjectInput = Pick<
  Project,
  "projectID" | "name" | "description" | "status"
>;

export type UpdateProjectInput = Partial<
  Pick<
    Project,
    | "name"
    | "description"
    | "github"
    | "figma"
    | "notion"
    | "localdir"
    | "status"
  >
>;
export type CreateProjectInput = Pick<Project, "name"> &
  Omit<UpdateProjectInput, "name">;
export type UpdateMilestoneInput = Partial<
  Pick<
    ProjectMilestone,
    "name" | "description" | "dueDate" | "status" | "order"
  >
>;
export type CreateMilestoneInput = Pick<
  ProjectMilestone,
  "projectID" | "name"
> &
  Omit<UpdateMilestoneInput, "name">;
export type UpdateTaskInput = Partial<
  Pick<
    ProjectTask,
    "name" | "description" | "milestoneID" | "dueDate" | "status" | "order"
  >
>;
export type CreateTaskInput = Pick<ProjectTask, "projectID" | "name"> &
  Omit<UpdateTaskInput, "name">;
export interface FetchTasksParams {
  search?: string;
  status?: ProjectTask["status"];
  milestoneID?: string | null;
}

export interface MilestonesApi {
  list: (projectID: string) => Promise<ProjectMilestone[]>;
  get: (
    projectID: string,
    milestoneID: string,
  ) => Promise<ProjectMilestone | null>;
  create: (input: CreateMilestoneInput) => Promise<ProjectMilestone>;
  update: (
    projectID: string,
    milestoneID: string,
    patch: UpdateMilestoneInput,
  ) => Promise<ProjectMilestone>;
  delete: (projectID: string, milestoneID: string) => Promise<void>;
}
export interface TasksApi {
  move: (
    projectID: string,
    taskID: string,
    input: MoveTaskInput,
  ) => Promise<ProjectTask[]>;
  list: (
    projectID: string,
    params?: FetchTasksParams,
  ) => Promise<ProjectTask[]>;
  get: (projectID: string, taskID: string) => Promise<ProjectTask | null>;
  create: (input: CreateTaskInput) => Promise<ProjectTask>;
  update: (
    projectID: string,
    taskID: string,
    patch: UpdateTaskInput,
  ) => Promise<ProjectTask>;
  delete: (projectID: string, taskID: string) => Promise<void>;
}

export interface MoveTaskInput {
  status: ProjectTask["status"];
  // Insert before this task; null/omitted means append to the target column.
  beforeTaskID?: string | null;
}
export interface ProjectsApi {
  exportCanvasImage: (
    input: import("./canvas").CanvasImageExport,
  ) => Promise<boolean>;
  notes: {
    create: (input: import("./notes").CreateNoteInput) => Promise<ProjectNote>;
    update: (
      projectID: string,
      noteID: string,
      input: import("./notes").UpdateNoteInput,
    ) => Promise<ProjectNote>;
  };
  get: (projectID: string) => Promise<Project | null>;
  create: (input: CreateProjectInput) => Promise<Project>;
  update: (projectID: string, patch: UpdateProjectInput) => Promise<Project>;
  delete: (projectID: string) => Promise<void>;
  milestones: MilestonesApi;
  tasks: TasksApi;
  getCanvas: (projectID: string) => Promise<ProjectCanvas>;
  saveCanvasBackground: (
    projectID: string,
    canvasID: string,
    background: string,
  ) => Promise<void>;
  saveCanvasViewport: (
    projectID: string,
    canvasID: string,
    viewport: import("./canvas").CanvasDocument["viewport"],
  ) => Promise<void>;
  saveCanvas: (
    input: import("./canvas").SaveCanvasInput,
  ) => Promise<ProjectCanvas>;
  list: (params?: FetchProjectsParams) => Promise<FetchProjectsResponse>;
  details: (projectID: string) => Promise<ProjectDetails | null>;
  save: (projects: SaveProjectInput[]) => Promise<FetchProjectsResponse>;
  setTaskStatus: (
    projectID: string,
    taskID: string,
    status: ProjectTask["status"],
  ) => Promise<void>;
}
