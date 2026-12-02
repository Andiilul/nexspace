import { getQueryDatabase } from '../db'
import { validateCanvasDocument, type SaveCanvasInput } from '../../shared/types/canvas'
import type { ProjectCanvas } from '../../shared/types/project'

export async function saveCanvas(input: SaveCanvasInput): Promise<ProjectCanvas> {
  validateCanvasDocument(input)
  if (typeof input.canvasID !== 'string' || !input.canvasID.trim() || typeof input.projectID !== 'string' || !input.projectID.trim() ||
    typeof input.name !== 'string' || !input.name.trim() || input.name.length > 120) throw new Error('Identitas canvas tidak valid.')

  return getQueryDatabase().transaction().execute(async (trx) => {
    const project = await trx.selectFrom('Project').select('projectID').where('projectID', '=', input.projectID).executeTakeFirst()
    if (!project) throw new Error('Project tidak ditemukan.')
    const existing = await trx.selectFrom('ProjectCanvas').select('projectID').where('canvasID', '=', input.canvasID).executeTakeFirst()
    if (existing && existing.projectID !== input.projectID) throw new Error('Canvas bukan milik project ini.')
    for (const node of input.nodes) {
      if (node.type !== 'task') continue
      const task = await trx.selectFrom('ProjectTask').select('taskID')
        .where('taskID', '=', node.taskID).where('projectID', '=', input.projectID).executeTakeFirst()
      if (!task) throw new Error('Task Box harus merujuk task pada project yang sama.')
    }
    const now = new Date().toISOString()
    const values = {
      name: input.name.trim(), nodes: JSON.stringify(input.nodes), edges: JSON.stringify(input.edges),
      viewport: JSON.stringify(input.viewport), schemaVersion: input.schemaVersion, updatedAt: now,
    }
    return trx.insertInto('ProjectCanvas').values({
      canvasID: input.canvasID, projectID: input.projectID, ...values, createdAt: now,
    }).onConflict((conflict) => conflict.column('canvasID').doUpdateSet(values))
      .returningAll().executeTakeFirstOrThrow()
  })
}
