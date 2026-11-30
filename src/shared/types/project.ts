export interface Project {
  projectID: string
  name: string
  description: string
  github: string | null
  figma: string | null
  notion: string | null
  localdir: string | null
  status: 'planning' | 'in_progress' | 'completed' | 'approved' | 'archived'
  createdAt: string
  updatedAt: string
}

export interface FetchProjectsParams {
  // Cari sebagian nama; spasi di awal/akhir diabaikan.
  search?: string
  status?: Project['status']
}

// Hasil mengambil project sesuai filter. Array kosong jika tidak ada kecocokan.
export type FetchProjectsResponse = Project[]

// Parameter dan hasil mengambil satu project berdasarkan ID.
export type FetchProjectByIdParams = Pick<Project, 'projectID'>
export type FetchProjectByIdResponse = Project | null

export interface ProjectMilestone {
  milestoneID: string; projectID: string; name: string; description: string
  dueDate: string | null; status: 'not_started' | 'in_progress' | 'completed'
  createdAt: string; updatedAt: string
}
export interface ProjectTask {
  taskID: string; projectID: string; milestoneID: string | null
  name: string; description: string; dueDate: string | null
  status: 'todo' | 'doing' | 'done'; scope: 'backlog' | 'committed'
  createdAt: string; updatedAt: string
}
export interface ProjectNote {
  noteID: string; projectID: string; title: string; content: string
  createdAt: string; updatedAt: string
}
export interface ProjectCanvas {
  canvasID: string; projectID: string; name: string; nodes: string; edges: string
  viewport: string; schemaVersion: number; createdAt: string; updatedAt: string
}
export interface ProjectDetails {
  project: Project
  milestones: ProjectMilestone[]
  tasks: ProjectTask[]
  notes: ProjectNote[]
  canvases: ProjectCanvas[]
}
export type SaveProjectInput = Pick<Project, 'projectID' | 'name' | 'description' | 'status'>
export interface ProjectsApi {
  list: (params?: FetchProjectsParams) => Promise<FetchProjectsResponse>
  details: (projectID: string) => Promise<ProjectDetails | null>
  save: (projects: SaveProjectInput[]) => Promise<FetchProjectsResponse>
  setTaskStatus: (projectID: string, taskID: string, status: ProjectTask['status']) => Promise<void>
}
