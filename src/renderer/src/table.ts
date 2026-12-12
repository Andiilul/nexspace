// Draft schema reference only; keep these declarations out of the global scope.
export {};

interface Profile {
  profileID: string;
  name: string;
  avatar: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface Project {
  projectID: string;
  name: string;
  description: string;
  github: string | null;
  figma: string | null;
  notion: string | null;
  localdir: string;
  status: "planning" | "in-progress" | "completed" | "approved" | "archived";
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectMilestone {
  order: number;
  milestoneID: string;
  projectID: string;
  name: string;
  description: string;
  dueDate: Date | null;
  status: "not-started" | "in-progress" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectTask {
  order: number;
  taskID: string;
  milestoneID: string | null;
  name: string;
  description: string;
  dueDate: Date | null;
  status: "backlog" | "todo" | "doing" | "done";
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectNotes {
  noteID: string;
  projectID: string;
  title: string;
  content: string; //rich text
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectCanvas {
  canvasID: string;
  projectID: string;
  name: string;

  createdAt: Date;
  updatedAt: Date;
}
