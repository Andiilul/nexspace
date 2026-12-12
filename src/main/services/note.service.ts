import { randomUUID } from "node:crypto";
import { getQueryDatabase } from "../db";
import { assertID, inputObject } from "./validation";
import { requireProject } from "./relations";
import {
  validateNoteContent,
  type UpdateNoteInput,
  type CreateNoteInput,
} from "../../shared/types/notes";
import type { ProjectNote } from "../../shared/types/project";

export async function createNote(input: CreateNoteInput): Promise<ProjectNote> {
  inputObject(input, ["projectID", "title", "content"]);
  assertID(input.projectID);
  if (
    typeof input.title !== "string" ||
    !input.title.trim() ||
    input.title.trim().length > 120
  )
    throw new Error("Judul wajib diisi, maksimal 120 karakter.");
  const content = validateNoteContent(input.content);
  const db = getQueryDatabase();
  await requireProject(db, input.projectID);
  const now = new Date().toISOString();
  return db
    .insertInto("ProjectNotes")
    .values({
      noteID: randomUUID(),
      projectID: input.projectID,
      title: input.title.trim(),
      content,
      createdAt: now,
      updatedAt: now,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
}

export async function updateNote(
  projectID: string,
  noteID: string,
  input: UpdateNoteInput,
): Promise<ProjectNote> {
  assertID(projectID);
  assertID(noteID);
  inputObject(input, ["title", "content"]);
  if (
    typeof input.title !== "string" ||
    !input.title.trim() ||
    input.title.trim().length > 120
  )
    throw new Error("Judul wajib diisi, maksimal 120 karakter.");
  const content = validateNoteContent(input.content);
  const note = await getQueryDatabase()
    .updateTable("ProjectNotes")
    .set({
      title: input.title.trim(),
      content,
      updatedAt: new Date().toISOString(),
    })
    .where("projectID", "=", projectID)
    .where("noteID", "=", noteID)
    .returningAll()
    .executeTakeFirst();
  if (!note) throw new Error("Note tidak ditemukan pada project ini.");
  return note;
}
