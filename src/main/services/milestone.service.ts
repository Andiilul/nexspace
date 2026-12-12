import { randomUUID } from "node:crypto";
import { getQueryDatabase } from "../db";
import type {
  ProjectMilestone,
  CreateMilestoneInput,
  UpdateMilestoneInput,
} from "../../shared/types/project";
import {
  assertID,
  inputObject,
  nameValue,
  milestoneFields,
  milestoneValues,
} from "./validation";
import {
  requireProject,
  orderedMilestones,
  writeMilestoneOrder,
} from "./relations";

export async function getMilestones(
  projectID: string,
): Promise<ProjectMilestone[]> {
  assertID(projectID);
  return getQueryDatabase()
    .selectFrom("ProjectMilestone")
    .selectAll()
    .where("projectID", "=", projectID)
    .orderBy("order")
    .orderBy("createdAt")
    .orderBy("milestoneID")
    .execute();
}

export async function getMilestoneById(
  projectID: string,
  milestoneID: string,
): Promise<ProjectMilestone | null> {
  assertID(projectID);
  assertID(milestoneID);
  return (
    (await getQueryDatabase()
      .selectFrom("ProjectMilestone")
      .selectAll()
      .where("projectID", "=", projectID)
      .where("milestoneID", "=", milestoneID)
      .executeTakeFirst()) ?? null
  );
}

export async function createMilestone(
  input: CreateMilestoneInput,
): Promise<ProjectMilestone> {
  inputObject(input, [...milestoneFields, "projectID"]);
  assertID(input.projectID);
  const values = milestoneValues(input);
  const name = nameValue(input.name);
  return getQueryDatabase()
    .transaction()
    .execute(async (trx) => {
      await requireProject(trx, input.projectID);
      const ids = (await orderedMilestones(trx, input.projectID)).map(
        (item) => item.milestoneID,
      );
      const order = values.order ?? ids.length;
      if (order > ids.length) throw new Error(`Order maksimal ${ids.length}.`);
      const now = new Date().toISOString();
      const milestoneID = randomUUID();
      await trx
        .insertInto("ProjectMilestone")
        .values({
          ...values,
          name,
          projectID: input.projectID,
          milestoneID,
          order,
          createdAt: now,
          updatedAt: now,
        })
        .execute();
      ids.splice(order, 0, milestoneID);
      await writeMilestoneOrder(trx, input.projectID, ids, now);
      return trx
        .selectFrom("ProjectMilestone")
        .selectAll()
        .where("milestoneID", "=", milestoneID)
        .executeTakeFirstOrThrow();
    });
}

export async function updateMilestone(
  projectID: string,
  milestoneID: string,
  patch: UpdateMilestoneInput,
): Promise<ProjectMilestone> {
  assertID(projectID);
  assertID(milestoneID);
  inputObject(patch, milestoneFields, true);
  const values = milestoneValues(patch);
  return getQueryDatabase()
    .transaction()
    .execute(async (trx) => {
      const now = new Date().toISOString();
      const updated = await trx
        .updateTable("ProjectMilestone")
        .set({ ...values, updatedAt: now })
        .where("projectID", "=", projectID)
        .where("milestoneID", "=", milestoneID)
        .returningAll()
        .executeTakeFirst();
      if (!updated)
        throw new Error("Milestone tidak ditemukan pada project ini.");
      if (values.order !== undefined) {
        const ids = (await orderedMilestones(trx, projectID))
          .map((item) => item.milestoneID)
          .filter((id) => id !== milestoneID);
        if (values.order > ids.length)
          throw new Error(`Order maksimal ${ids.length}.`);
        ids.splice(values.order, 0, milestoneID);
        await writeMilestoneOrder(trx, projectID, ids, now);
      }
      return trx
        .selectFrom("ProjectMilestone")
        .selectAll()
        .where("milestoneID", "=", milestoneID)
        .executeTakeFirstOrThrow();
    });
}

export async function deleteMilestone(
  projectID: string,
  milestoneID: string,
): Promise<void> {
  assertID(projectID);
  assertID(milestoneID);
  await getQueryDatabase()
    .transaction()
    .execute(async (trx) => {
      const result = await trx
        .deleteFrom("ProjectMilestone")
        .where("projectID", "=", projectID)
        .where("milestoneID", "=", milestoneID)
        .executeTakeFirst();
      if (result.numDeletedRows === 0n)
        throw new Error("Milestone tidak ditemukan pada project ini.");
      const ids = (await orderedMilestones(trx, projectID)).map(
        (item) => item.milestoneID,
      );
      await writeMilestoneOrder(trx, projectID, ids, new Date().toISOString());
      // The existing trigger detaches tasks instead of deleting them.
    });
}
