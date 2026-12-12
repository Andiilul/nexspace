import { getQueryDatabase } from "../db";
import { updateTask } from "./task.service";
import type {
  ProjectDetails,
  SaveProjectInput,
  ProjectTask,
  FetchProjectsParams,
  FetchProjectsResponse,
  FetchProjectByIdParams,
  FetchProjectByIdResponse,
} from "../../shared/types/project";

export async function getProjects({
  search = "",
  status,
}: FetchProjectsParams = {}): Promise<FetchProjectsResponse> {
  let query = getQueryDatabase().selectFrom("Project").selectAll();
  if (search.trim()) {
    // instr treats % and _ literally, unlike LIKE.
    query = query.where((eb) =>
      eb(
        eb.fn<number>("instr", [
          eb.fn<string>("lower", ["name"]),
          eb.fn<string>("lower", [eb.val(search.trim())]),
        ]),
        ">",
        0,
      ),
    );
  }
  if (status) query = query.where("status", "=", status);
  return query
    .orderBy("updatedAt", "desc")
    .orderBy("projectID", "asc")
    .execute();
}

export async function getProjectById(
  projectID: FetchProjectByIdParams["projectID"],
): Promise<FetchProjectByIdResponse> {
  return (
    (await getQueryDatabase()
      .selectFrom("Project")
      .selectAll()
      .where("projectID", "=", projectID)
      .executeTakeFirst()) ?? null
  );
}

export async function getProjectDetails(
  projectID: string,
): Promise<ProjectDetails | null> {
  return getQueryDatabase()
    .transaction()
    .execute(async (trx) => {
      const project = await trx
        .selectFrom("Project")
        .selectAll()
        .where("projectID", "=", projectID)
        .executeTakeFirst();
      if (!project) return null;
      const [milestones, tasks, notes, canvases] = await Promise.all([
        trx
          .selectFrom("ProjectMilestone")
          .selectAll()
          .where("projectID", "=", projectID)
          .orderBy("order")
          .orderBy("createdAt")
          .orderBy("milestoneID")
          .execute(),
        trx
          .selectFrom("ProjectTask")
          .selectAll()
          .where("projectID", "=", projectID)
          .orderBy("status")
          .orderBy("order")
          .orderBy("createdAt")
          .orderBy("taskID")
          .execute(),
        trx
          .selectFrom("ProjectNotes")
          .selectAll()
          .where("projectID", "=", projectID)
          .orderBy("createdAt", "desc")
          .orderBy("noteID")
          .execute(),
        trx
          .selectFrom("ProjectCanvas")
          .selectAll()
          .where("projectID", "=", projectID)
          .orderBy("createdAt")
          .orderBy("canvasID")
          .execute(),
      ]);
      return { project, milestones, tasks, notes, canvases };
    });
}

export async function saveProjects(
  projects: SaveProjectInput[],
): Promise<FetchProjectsResponse> {
  await getQueryDatabase()
    .transaction()
    .execute(async (trx) => {
      const now = new Date().toISOString();
      for (const project of projects) {
        const values = {
          name: project.name.trim(),
          description: project.description,
          status: project.status,
          updatedAt: now,
        };
        await trx
          .insertInto("Project")
          .values({ projectID: project.projectID, ...values, createdAt: now })
          .onConflict((conflict) =>
            conflict.column("projectID").doUpdateSet(values),
          )
          .execute();
      }
    });
  return getProjects();
}

export async function setTaskStatus(
  projectID: string,
  taskID: string,
  status: ProjectTask["status"],
): Promise<void> {
  await updateTask(projectID, taskID, { status });
}
