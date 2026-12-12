import type { Kysely } from "kysely";
import type { DatabaseSchema } from "../db/schema";

export async function requireProject(
  db: Kysely<DatabaseSchema>,
  projectID: string,
): Promise<void> {
  if (
    !(await db
      .selectFrom("Project")
      .select("projectID")
      .where("projectID", "=", projectID)
      .executeTakeFirst())
  ) {
    throw new Error("Project tidak ditemukan.");
  }
}

export async function requireMilestone(
  db: Kysely<DatabaseSchema>,
  projectID: string,
  milestoneID: string | null | undefined,
): Promise<void> {
  if (milestoneID == null) return;
  const milestone = await db
    .selectFrom("ProjectMilestone")
    .select("milestoneID")
    .where("projectID", "=", projectID)
    .where("milestoneID", "=", milestoneID)
    .executeTakeFirst();
  if (!milestone)
    throw new Error("Milestone tidak ditemukan pada project ini.");
}

export async function orderedMilestones(
  db: Kysely<DatabaseSchema>,
  projectID: string,
) {
  return db
    .selectFrom("ProjectMilestone")
    .select(["milestoneID", "order"])
    .where("projectID", "=", projectID)
    .orderBy("order")
    .orderBy("createdAt")
    .orderBy("milestoneID")
    .execute();
}

export async function writeMilestoneOrder(
  db: Kysely<DatabaseSchema>,
  projectID: string,
  ids: string[],
  now: string,
): Promise<void> {
  for (const [order, milestoneID] of ids.entries()) {
    await db
      .updateTable("ProjectMilestone")
      .set({ order, updatedAt: now })
      .where("projectID", "=", projectID)
      .where("milestoneID", "=", milestoneID)
      .where("order", "!=", order)
      .execute();
  }
}
