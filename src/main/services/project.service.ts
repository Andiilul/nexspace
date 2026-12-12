import { randomUUID } from "node:crypto";
import { getQueryDatabase } from "../db";
import type {
  CreateProjectInput,
  UpdateProjectInput,
  Project,
} from "../../shared/types/project";
import {
  assertID,
  inputObject,
  nameValue,
  projectFields,
  projectValues,
} from "./validation";

export async function createProject(
  input: CreateProjectInput,
): Promise<Project> {
  inputObject(input, projectFields);
  const now = new Date().toISOString();
  return getQueryDatabase()
    .insertInto("Project")
    .values({
      ...projectValues(input),
      name: nameValue(input.name),
      projectID: randomUUID(),
      createdAt: now,
      updatedAt: now,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
}

export async function updateProject(
  projectID: string,
  patch: UpdateProjectInput,
): Promise<Project> {
  assertID(projectID);
  inputObject(patch, projectFields, true);
  const project = await getQueryDatabase()
    .updateTable("Project")
    .set({ ...projectValues(patch), updatedAt: new Date().toISOString() })
    .where("projectID", "=", projectID)
    .returningAll()
    .executeTakeFirst();
  if (!project) throw new Error("Project tidak ditemukan.");
  return project;
}

export async function deleteProject(projectID: string): Promise<void> {
  assertID(projectID);
  const result = await getQueryDatabase()
    .deleteFrom("Project")
    .where("projectID", "=", projectID)
    .executeTakeFirst();
  if (result.numDeletedRows === 0n) throw new Error("Project tidak ditemukan.");
  // Foreign keys cascade to project data. Never delete the folder at localdir.
}
