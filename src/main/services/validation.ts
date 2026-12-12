import type {
  UpdateProjectInput,
  UpdateMilestoneInput,
  UpdateTaskInput,
} from "../../shared/types/project";

export function assertID(value: unknown): asserts value is string {
  if (typeof value !== "string" || !value.trim())
    throw new Error("ID tidak valid.");
}

export function inputObject(
  input: unknown,
  allowed: readonly string[],
  patch = false,
): asserts input is Record<string, unknown> {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("Input harus berupa object.");
  const keys = Object.keys(input);
  if (keys.some((key) => !allowed.includes(key)))
    throw new Error("Field input tidak diizinkan.");
  if (patch && !Object.values(input).some((value) => value !== undefined))
    throw new Error("Patch tidak boleh kosong.");
}

export function nameValue(value: unknown): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 80)
    throw new Error("Nama wajib diisi, maksimal 80 karakter.");
  return value.trim();
}
function text(value: unknown): string {
  if (typeof value !== "string") throw new Error("Teks tidak valid.");
  return value;
}
function nullableText(value: unknown): string | null {
  if (value === null) return null;
  return text(value).trim() || null;
}
function dueDate(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new Error("Tanggal harus YYYY-MM-DD atau null.");
  const parsed = new Date(`${value}T00:00:00Z`);
  if (
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  )
    throw new Error("Tanggal tidak valid.");
  return value;
}
export function enumValue<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T {
  if (typeof value !== "string" || !allowed.includes(value as T))
    throw new Error("Status tidak valid.");
  return value as T;
}
export const projectStatuses = [
  "planning",
  "in_progress",
  "completed",
  "approved",
  "archived",
] as const;
export const milestoneStatuses = [
  "not_started",
  "in_progress",
  "completed",
] as const;
export const taskStatuses = ["backlog", "todo", "doing", "done"] as const;
export const projectFields = [
  "name",
  "description",
  "github",
  "figma",
  "notion",
  "localdir",
  "status",
] as const;
export const milestoneFields = [
  "name",
  "description",
  "dueDate",
  "status",
  "order",
] as const;
export const taskFields = [
  "name",
  "description",
  "milestoneID",
  "dueDate",
  "status",
  "order",
] as const;

export function projectValues(input: UpdateProjectInput): UpdateProjectInput {
  const values: UpdateProjectInput = {};
  if (input.name !== undefined) values.name = nameValue(input.name);
  if (input.description !== undefined)
    values.description = text(input.description);
  if (input.status !== undefined)
    values.status = enumValue(input.status, projectStatuses);
  if (input.localdir !== undefined)
    values.localdir = nullableText(input.localdir);
  for (const field of ["github", "figma", "notion"] as const) {
    if (input[field] === undefined) continue;
    const url = nullableText(input[field]);
    if (url !== null) {
      try {
        if (!["http:", "https:"].includes(new URL(url).protocol))
          throw new Error();
      } catch {
        throw new Error(`${field} harus berupa URL http/https atau null.`);
      }
    }
    values[field] = url;
  }
  return values;
}

export function milestoneValues(
  input: UpdateMilestoneInput,
): UpdateMilestoneInput {
  const values: UpdateMilestoneInput = {};
  if (input.name !== undefined) values.name = nameValue(input.name);
  if (input.description !== undefined)
    values.description = text(input.description);
  if (input.dueDate !== undefined) values.dueDate = dueDate(input.dueDate);
  if (input.status !== undefined)
    values.status = enumValue(input.status, milestoneStatuses);
  if (input.order !== undefined) {
    if (!Number.isSafeInteger(input.order) || input.order < 0)
      throw new Error("Order harus integer non-negatif.");
    values.order = input.order;
  }
  return values;
}

export function taskValues(input: UpdateTaskInput): UpdateTaskInput {
  const values: UpdateTaskInput = {};
  if (input.order !== undefined) {
    if (!Number.isSafeInteger(input.order) || input.order < 0)
      throw new Error("Order harus integer non-negatif.");
    values.order = input.order;
  }
  if (input.name !== undefined) values.name = nameValue(input.name);
  if (input.description !== undefined)
    values.description = text(input.description);
  if (input.dueDate !== undefined) values.dueDate = dueDate(input.dueDate);
  if (input.status !== undefined)
    values.status = enumValue(input.status, taskStatuses);
  if (input.milestoneID !== undefined) {
    if (input.milestoneID !== null) assertID(input.milestoneID);
    values.milestoneID = input.milestoneID;
  }
  return values;
}
