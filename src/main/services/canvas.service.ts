import { randomUUID } from "node:crypto";
import { getQueryDatabase } from "../db";
import {
  validateCanvasDocument,
  type SaveCanvasInput,
} from "../../shared/types/canvas";
import type { ProjectCanvas } from "../../shared/types/project";

export async function saveCanvas(
  input: SaveCanvasInput,
): Promise<ProjectCanvas> {
  validateCanvasDocument(input);
  if (
    typeof input.canvasID !== "string" ||
    !input.canvasID.trim() ||
    typeof input.projectID !== "string" ||
    !input.projectID.trim() ||
    typeof input.name !== "string" ||
    !input.name.trim() ||
    input.name.length > 120
  )
    throw new Error("Identitas canvas tidak valid.");

  return getQueryDatabase()
    .transaction()
    .execute(async (trx) => {
      const project = await trx
        .selectFrom("Project")
        .select("projectID")
        .where("projectID", "=", input.projectID)
        .executeTakeFirst();
      if (!project) throw new Error("Project tidak ditemukan.");
      const existing = await trx
        .selectFrom("ProjectCanvas")
        .select("projectID")
        .where("canvasID", "=", input.canvasID)
        .executeTakeFirst();
      if (existing && existing.projectID !== input.projectID)
        throw new Error("Canvas bukan milik project ini.");
      const board = await trx
        .selectFrom("ProjectCanvas")
        .select("canvasID")
        .where("projectID", "=", input.projectID)
        .executeTakeFirst();
      if (board && board.canvasID !== input.canvasID)
        throw new Error("Project sudah memiliki canvas.");
      for (const node of input.nodes) {
        if (node.type !== "task") continue;
        const task = await trx
          .selectFrom("ProjectTask")
          .select("taskID")
          .where("taskID", "=", node.taskID)
          .where("projectID", "=", input.projectID)
          .executeTakeFirst();
        if (!task)
          throw new Error(
            "Task Box harus merujuk task pada project yang sama.",
          );
      }
      const now = new Date().toISOString();
      const values = {
        name: input.name.trim(),
        nodes: JSON.stringify(input.nodes),
        edges: JSON.stringify(input.edges),
        viewport: JSON.stringify(input.viewport),
        schemaVersion: input.schemaVersion,
        updatedAt: now,
      };
      return trx
        .insertInto("ProjectCanvas")
        .values({
          canvasID: input.canvasID,
          projectID: input.projectID,
          ...values,
          createdAt: now,
        })
        .onConflict((conflict) =>
          conflict.column("canvasID").doUpdateSet(values),
        )
        .returningAll()
        .executeTakeFirstOrThrow();
    });
}

/** Update only the camera; never overwrite unsaved node/edge edits. */
export async function saveCanvasViewport(
  projectID: string,
  canvasID: string,
  viewport: { x: number; y: number; zoom: number },
): Promise<void> {
  if (
    typeof projectID !== "string" ||
    !projectID.trim() ||
    typeof canvasID !== "string" ||
    !canvasID.trim()
  )
    throw new Error("Identitas canvas tidak valid.");
  validateCanvasDocument({ schemaVersion: 1, nodes: [], edges: [], viewport });
  const result = await getQueryDatabase()
    .updateTable("ProjectCanvas")
    .set({ viewport: JSON.stringify(viewport) })
    .where("projectID", "=", projectID)
    .where("canvasID", "=", canvasID)
    .executeTakeFirst();
  if (!result.numUpdatedRows)
    throw new Error("Canvas tidak ditemukan pada project ini.");
}

export async function getCanvas(projectID: string): Promise<ProjectCanvas> {
  if (typeof projectID !== "string" || !projectID.trim())
    throw new Error("ID project tidak valid.");
  const db = getQueryDatabase();
  const existing = await db
    .selectFrom("ProjectCanvas")
    .selectAll()
    .where("projectID", "=", projectID)
    .executeTakeFirst();
  if (existing) return existing;
  const now = new Date().toISOString();
  await db
    .insertInto("ProjectCanvas")
    .values({
      canvasID: randomUUID(),
      projectID,
      name: "Canvas",
      createdAt: now,
      updatedAt: now,
    })
    .onConflict((conflict) => conflict.column("projectID").doNothing())
    .execute();
  return db
    .selectFrom("ProjectCanvas")
    .selectAll()
    .where("projectID", "=", projectID)
    .executeTakeFirstOrThrow();
}
export async function saveCanvasBackground(
  projectID: string,
  canvasID: string,
  background: string,
): Promise<void> {
  if (typeof background !== "string" || !/^#[0-9a-f]{6}$/i.test(background))
    throw new Error("Warna background tidak valid.");
  if (typeof projectID !== "string" || typeof canvasID !== "string")
    throw new Error("ID canvas tidak valid.");
  const result = await getQueryDatabase()
    .updateTable("ProjectCanvas")
    .set({ background })
    .where("projectID", "=", projectID)
    .where("canvasID", "=", canvasID)
    .executeTakeFirst();
  if (!result.numUpdatedRows)
    throw new Error("Canvas tidak ditemukan pada project ini.");
}
