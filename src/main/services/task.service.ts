import { randomUUID } from 'node:crypto'
import { getQueryDatabase } from '../db'
import type { ProjectTask, CreateTaskInput, UpdateTaskInput, FetchTasksParams } from '../../shared/types/project'
import { validateCanvasDocument } from '../../shared/types/canvas'
import { assertID, inputObject, nameValue, taskFields, taskValues, enumValue, taskStatuses } from './validation'
import { requireProject, requireMilestone } from './relations'

export async function getTasks(projectID: string, params: FetchTasksParams = {}): Promise<ProjectTask[]> {
  assertID(projectID); inputObject(params, ['search', 'status', 'milestoneID'])
  let query = getQueryDatabase().selectFrom('ProjectTask').selectAll().where('projectID', '=', projectID)
  if (params.search !== undefined) {
    if (typeof params.search !== 'string') throw new Error('Search harus berupa teks.')
    const search = params.search.trim()
    query = query.where((eb) => eb(eb.fn<number>('instr', [
      eb.fn<string>('lower', ['name']), eb.fn<string>('lower', [eb.val(search)]),
    ]), '>', 0))
  }
  if (params.status !== undefined) query = query.where('status', '=', enumValue(params.status, taskStatuses))
  if (params.milestoneID === null) query = query.where('milestoneID', 'is', null)
  else if (params.milestoneID !== undefined) { assertID(params.milestoneID); query = query.where('milestoneID', '=', params.milestoneID) }
  return query.orderBy('createdAt').orderBy('taskID').execute()
}

export async function getTaskById(projectID: string, taskID: string): Promise<ProjectTask | null> {
  assertID(projectID); assertID(taskID)
  return await getQueryDatabase().selectFrom('ProjectTask').selectAll()
    .where('projectID', '=', projectID).where('taskID', '=', taskID).executeTakeFirst() ?? null
}

export async function createTask(input: CreateTaskInput): Promise<ProjectTask> {
  inputObject(input, [...taskFields, 'projectID']); assertID(input.projectID)
  const values = taskValues(input)
  const name = nameValue(input.name)
  return getQueryDatabase().transaction().execute(async (trx) => {
    await requireProject(trx, input.projectID)
    await requireMilestone(trx, input.projectID, values.milestoneID)
    const now = new Date().toISOString()
    return trx.insertInto('ProjectTask').values({ ...values, name, projectID: input.projectID,
      taskID: randomUUID(), createdAt: now, updatedAt: now,
    }).returningAll().executeTakeFirstOrThrow()
  })
}

export async function updateTask(projectID: string, taskID: string, patch: UpdateTaskInput): Promise<ProjectTask> {
  assertID(projectID); assertID(taskID); inputObject(patch, taskFields, true)
  const values = taskValues(patch)
  return getQueryDatabase().transaction().execute(async (trx) => {
    await requireMilestone(trx, projectID, values.milestoneID)
    const task = await trx.updateTable('ProjectTask').set({ ...values, updatedAt: new Date().toISOString() })
      .where('projectID', '=', projectID).where('taskID', '=', taskID).returningAll().executeTakeFirst()
    if (!task) throw new Error('Task tidak ditemukan pada project ini.')
    return task
  })
}

export async function deleteTask(projectID: string, taskID: string): Promise<void> {
  assertID(projectID); assertID(taskID)
  await getQueryDatabase().transaction().execute(async (trx) => {
    const task = await trx.selectFrom('ProjectTask').select('taskID').where('projectID', '=', projectID)
      .where('taskID', '=', taskID).executeTakeFirst()
    if (!task) throw new Error('Task tidak ditemukan pada project ini.')
    // Only remove Task Boxes and their arrows; preserve unrelated canvas content.
    const canvases = await trx.selectFrom('ProjectCanvas').selectAll().where('projectID', '=', projectID).execute()
    for (const canvas of canvases) {
      const document = { nodes: JSON.parse(canvas.nodes), edges: JSON.parse(canvas.edges),
        viewport: JSON.parse(canvas.viewport), schemaVersion: canvas.schemaVersion }
      validateCanvasDocument(document)
      const removed = new Set(document.nodes.filter((node) => node.type === 'task' && node.taskID === taskID).map((node) => node.nodeID))
      if (!removed.size) continue
      await trx.updateTable('ProjectCanvas').set({
        nodes: JSON.stringify(document.nodes.filter((node) => !removed.has(node.nodeID))),
        edges: JSON.stringify(document.edges.filter((edge) => !removed.has(edge.sourceNodeID) && !removed.has(edge.targetNodeID))),
        updatedAt: new Date().toISOString(),
      }).where('canvasID', '=', canvas.canvasID).execute()
    }
    await trx.deleteFrom('ProjectTask').where('projectID', '=', projectID).where('taskID', '=', taskID).execute()
  })
}
