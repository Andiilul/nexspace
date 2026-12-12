import { randomUUID } from "node:crypto";
import { getQueryDatabase } from "../db";
import type {
  ProjectTask,
  CreateTaskInput,
  UpdateTaskInput,
  FetchTasksParams,
  MoveTaskInput,
} from "../../shared/types/project";
import type { Kysely } from "kysely";
import type { DatabaseSchema } from "../db/schema";
import { validateCanvasDocument } from "../../shared/types/canvas";
import {
  assertID,
  inputObject,
  nameValue,
  taskFields,
  taskValues,
  enumValue,
  taskStatuses,
} from "./validation";
import { requireProject, requireMilestone } from "./relations";

async function columnTasks(
  db: Kysely<DatabaseSchema>,
  projectID: string,
  status: ProjectTask["status"],
) {
  return db
    .selectFrom("ProjectTask")
    .selectAll()
    .where("projectID", "=", projectID)
    .where("status", "=", status)
    .orderBy("order")
    .orderBy("createdAt")
    .orderBy("taskID")
    .execute();
}

async function writeOrder(
  db: Kysely<DatabaseSchema>,
  projectID: string,
  status: ProjectTask["status"],
  ids: string[],
  now: string,
) {
  for (const [order, taskID] of ids.entries()) {
    await db
      .updateTable("ProjectTask")
      .set({ order, updatedAt: now })
      .where("projectID", "=", projectID)
      .where("status", "=", status)
      .where("taskID", "=", taskID)
      .where("order", "!=", order)
      .execute();
  }
}

async function patchTask(
  db: Kysely<DatabaseSchema>,
  projectID: string,
  taskID: string,
  values: UpdateTaskInput,
): Promise<ProjectTask> {
  const existing = await db
    .selectFrom("ProjectTask")
    .selectAll()
    .where("projectID", "=", projectID)
    .where("taskID", "=", taskID)
    .executeTakeFirst();
  if (!existing) throw new Error("Task tidak ditemukan pada project ini.");
  await requireMilestone(db, projectID, values.milestoneID);
  const status = values.status ?? existing.status;
  const moving = status !== existing.status || values.order !== undefined;
  const ids = moving
    ? (await columnTasks(db, projectID, status))
        .map((task) => task.taskID)
        .filter((id) => id !== taskID)
    : [];
  const order = moving ? (values.order ?? ids.length) : existing.order;
  if (moving && order > ids.length)
    throw new Error(`Order maksimal ${ids.length}.`);
  const now = new Date().toISOString();
  await db
    .updateTable("ProjectTask")
    .set({ ...values, status, order, updatedAt: now })
    .where("projectID", "=", projectID)
    .where("taskID", "=", taskID)
    .execute();
  if (moving) {
    ids.splice(order, 0, taskID);
    await writeOrder(db, projectID, status, ids, now);
    if (status !== existing.status) {
      const source = (await columnTasks(db, projectID, existing.status)).map(
        (task) => task.taskID,
      );
      await writeOrder(db, projectID, existing.status, source, now);
    }
  }
  return db
    .selectFrom("ProjectTask")
    .selectAll()
    .where("projectID", "=", projectID)
    .where("taskID", "=", taskID)
    .executeTakeFirstOrThrow();
}

export async function getTasks(
  projectID: string,
  params: FetchTasksParams = {},
): Promise<ProjectTask[]> {
  assertID(projectID);
  inputObject(params, ["search", "status", "milestoneID"]);
  let query = getQueryDatabase()
    .selectFrom("ProjectTask")
    .selectAll()
    .where("projectID", "=", projectID);
  if (params.search !== undefined) {
    if (typeof params.search !== "string")
      throw new Error("Search harus berupa teks.");
    const search = params.search.trim();
    query = query.where((eb) =>
      eb(
        eb.fn<number>("instr", [
          eb.fn<string>("lower", ["name"]),
          eb.fn<string>("lower", [eb.val(search)]),
        ]),
        ">",
        0,
      ),
    );
  }
  if (params.status !== undefined)
    query = query.where("status", "=", enumValue(params.status, taskStatuses));
  if (params.milestoneID === null)
    query = query.where("milestoneID", "is", null);
  else if (params.milestoneID !== undefined) {
    assertID(params.milestoneID);
    query = query.where("milestoneID", "=", params.milestoneID);
  }
  return query
    .orderBy("status")
    .orderBy("order")
    .orderBy("createdAt")
    .orderBy("taskID")
    .execute();
}

export async function getTaskById(
  projectID: string,
  taskID: string,
): Promise<ProjectTask | null> {
  assertID(projectID);
  assertID(taskID);
  return (
    (await getQueryDatabase()
      .selectFrom("ProjectTask")
      .selectAll()
      .where("projectID", "=", projectID)
      .where("taskID", "=", taskID)
      .executeTakeFirst()) ?? null
  );
}

export async function createTask(input: CreateTaskInput): Promise<ProjectTask> {
  inputObject(input, [...taskFields, "projectID"]);
  assertID(input.projectID);
  const values = taskValues(input);
  const name = nameValue(input.name);
  return getQueryDatabase()
    .transaction()
    .execute(async (trx) => {
      await requireProject(trx, input.projectID);
      await requireMilestone(trx, input.projectID, values.milestoneID);
      const now = new Date().toISOString();
      const status = values.status ?? "todo";
      const ids = (await columnTasks(trx, input.projectID, status)).map(
        (task) => task.taskID,
      );
      const order = values.order ?? ids.length;
      if (order > ids.length) throw new Error(`Order maksimal ${ids.length}.`);
      const taskID = randomUUID();
      await trx
        .insertInto("ProjectTask")
        .values({
          ...values,
          name,
          projectID: input.projectID,
          status,
          order,
          taskID,
          createdAt: now,
          updatedAt: now,
        })
        .execute();
      ids.splice(order, 0, taskID);
      await writeOrder(trx, input.projectID, status, ids, now);
      return trx
        .selectFrom("ProjectTask")
        .selectAll()
        .where("taskID", "=", taskID)
        .executeTakeFirstOrThrow();
    });
}

export async function updateTask(
  projectID: string,
  taskID: string,
  patch: UpdateTaskInput,
): Promise<ProjectTask> {
  assertID(projectID);
  assertID(taskID);
  inputObject(patch, taskFields, true);
  const values = taskValues(patch);
  return getQueryDatabase()
    .transaction()
    .execute((trx) => patchTask(trx, projectID, taskID, values));
}

export async function moveTask(
  projectID: string,
  taskID: string,
  input: MoveTaskInput,
): Promise<ProjectTask[]> {
  assertID(projectID);
  assertID(taskID);
  inputObject(input, ["status", "beforeTaskID"]);
  const status = enumValue(input.status, taskStatuses);
  if (input.beforeTaskID != null) assertID(input.beforeTaskID);
  return getQueryDatabase()
    .transaction()
    .execute(async (trx) => {
      const ids = (await columnTasks(trx, projectID, status))
        .map((task) => task.taskID)
        .filter((id) => id !== taskID);
      const order =
        input.beforeTaskID == null
          ? ids.length
          : ids.indexOf(input.beforeTaskID);
      if (order < 0)
        throw new Error("Target task tidak ditemukan pada kolom/project ini.");
      await patchTask(trx, projectID, taskID, { status, order });
      return trx
        .selectFrom("ProjectTask")
        .selectAll()
        .where("projectID", "=", projectID)
        .orderBy("status")
        .orderBy("order")
        .orderBy("createdAt")
        .orderBy("taskID")
        .execute();
    });
}

export async function deleteTask(
  projectID: string,
  taskID: string,
): Promise<void> {
  assertID(projectID);
  assertID(taskID);
  await getQueryDatabase()
    .transaction()
    .execute(async (trx) => {
      const task = await trx
        .selectFrom("ProjectTask")
        .select(["taskID", "status"])
        .where("projectID", "=", projectID)
        .where("taskID", "=", taskID)
        .executeTakeFirst();
      if (!task) throw new Error("Task tidak ditemukan pada project ini.");
      // Only remove Task Boxes and their arrows; preserve unrelated canvas content.
      const canvases = await trx
        .selectFrom("ProjectCanvas")
        .selectAll()
        .where("projectID", "=", projectID)
        .execute();
      for (const canvas of canvases) {
        const document = {
          nodes: JSON.parse(canvas.nodes),
          edges: JSON.parse(canvas.edges),
          viewport: JSON.parse(canvas.viewport),
          schemaVersion: canvas.schemaVersion,
        };
        validateCanvasDocument(document);
        const removed = new Set(
          document.nodes
            .filter((node) => node.type === "task" && node.taskID === taskID)
            .map((node) => node.nodeID),
        );
        if (!removed.size) continue;
        await trx
          .updateTable("ProjectCanvas")
          .set({
            nodes: JSON.stringify(
              document.nodes.filter((node) => !removed.has(node.nodeID)),
            ),
            edges: JSON.stringify(
              document.edges.filter(
                (edge) =>
                  !removed.has(edge.sourceNodeID) &&
                  !removed.has(edge.targetNodeID),
              ),
            ),
            updatedAt: new Date().toISOString(),
          })
          .where("canvasID", "=", canvas.canvasID)
          .execute();
      }
      await trx
        .deleteFrom("ProjectTask")
        .where("projectID", "=", projectID)
        .where("taskID", "=", taskID)
        .execute();
      const ids = (await columnTasks(trx, projectID, task.status)).map(
        (item) => item.taskID,
      );
      await writeOrder(
        trx,
        projectID,
        task.status,
        ids,
        new Date().toISOString(),
      );
    });
}
