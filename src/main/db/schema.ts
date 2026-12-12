import type { Generated } from "kysely";
import type {
  Project,
  ProjectMilestone,
  ProjectTask,
  ProjectNote,
  ProjectCanvas,
} from "../../shared/types/project";

// Generated means INSERT may omit a column with a database default.
// SELECT still returns its normal, non-optional type.
export interface DatabaseSchema {
  Profile: {
    profileID: string;
    name: string;
    avatar: Generated<string | null>;
    createdAt: string;
    updatedAt: string;
  };
  Project: Omit<
    Project,
    "description" | "github" | "figma" | "notion" | "localdir" | "status"
  > & {
    description: Generated<string>;
    github: Generated<string | null>;
    figma: Generated<string | null>;
    notion: Generated<string | null>;
    localdir: Generated<string | null>;
    status: Generated<Project["status"]>;
  };
  ProjectMilestone: Omit<
    ProjectMilestone,
    "description" | "dueDate" | "status" | "order"
  > & {
    description: Generated<string>;
    dueDate: Generated<string | null>;
    status: Generated<ProjectMilestone["status"]>;
    order: Generated<number>;
  };
  ProjectTask: Omit<
    ProjectTask,
    "description" | "milestoneID" | "dueDate" | "status" | "order"
  > & {
    order: Generated<number>;
    description: Generated<string>;
    milestoneID: Generated<string | null>;
    dueDate: Generated<string | null>;
    status: Generated<ProjectTask["status"]>;
  };
  ProjectNotes: ProjectNote;
  ProjectCanvas: Omit<
    ProjectCanvas,
    "nodes" | "edges" | "viewport" | "schemaVersion" | "background"
  > & {
    nodes: Generated<string>;
    edges: Generated<string>;
    viewport: Generated<string>;
    background: Generated<string>;
    schemaVersion: Generated<number>;
  };
}
