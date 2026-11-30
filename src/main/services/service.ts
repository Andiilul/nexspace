import { getDatabase } from '../db'
import type { ProjectDetails, SaveProjectInput, ProjectTask } from '../../shared/types/project'
import type {
  FetchProjectsParams,
  FetchProjectsResponse,
  FetchProjectByIdParams,
  FetchProjectByIdResponse,
} from '../../shared/types/project'

// Dipanggil dari main process setelah initializeDatabase().
// SQLite lokal tidak membutuhkan fetch HTTP atau async/await.
export function getProjects({ search = '', status }: FetchProjectsParams = {}): FetchProjectsResponse {
  const db = getDatabase()
  return db.prepare(`
    SELECT projectID, name, description, github, figma, notion,
           localdir, status, createdAt, updatedAt
    FROM Project
    WHERE instr(lower(name), lower(?)) > 0
      AND (? IS NULL OR status = ?)
    ORDER BY updatedAt DESC, projectID ASC
  `).all(search.trim(), status ?? null, status ?? null) as unknown as FetchProjectsResponse
}

export function getProjectDetails(projectID: string): ProjectDetails | null {
  const project = getProjectById(projectID)
  if (!project) return null
  const db = getDatabase()
  return {
    project,
    milestones: db.prepare('SELECT * FROM ProjectMilestone WHERE projectID = ? ORDER BY createdAt, milestoneID').all(projectID),
    tasks: db.prepare('SELECT * FROM ProjectTask WHERE projectID = ? ORDER BY createdAt, taskID').all(projectID),
    notes: db.prepare('SELECT * FROM ProjectNotes WHERE projectID = ? ORDER BY createdAt DESC, noteID').all(projectID),
    canvases: db.prepare('SELECT * FROM ProjectCanvas WHERE projectID = ? ORDER BY createdAt, canvasID').all(projectID),
  } as unknown as ProjectDetails
}

export function saveProjects(projects: SaveProjectInput[]): FetchProjectsResponse {
  const db = getDatabase()
  const statement = db.prepare(`
    INSERT INTO Project(projectID, name, description, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(projectID) DO UPDATE SET
      name = excluded.name, description = excluded.description,
      status = excluded.status, updatedAt = excluded.updatedAt
  `)
  db.exec('BEGIN IMMEDIATE')
  try {
    const now = new Date().toISOString()
    for (const project of projects) {
      statement.run(project.projectID, project.name.trim(), project.description, project.status, now, now)
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
  return getProjects()
}

export function setTaskStatus(projectID: string, taskID: string, status: ProjectTask['status']): void {
  const result = getDatabase().prepare(`
    UPDATE ProjectTask SET status = ?, updatedAt = ? WHERE projectID = ? AND taskID = ?
  `).run(status, new Date().toISOString(), projectID, taskID)
  if (!result.changes) throw new Error('Task tidak ditemukan pada project ini.')
}

// Parameter di-bind melalui ?, bukan digabung ke string SQL.
export function getProjectById(projectID: FetchProjectByIdParams['projectID']): FetchProjectByIdResponse {
  const db = getDatabase()
  const project = db.prepare(`
    SELECT projectID, name, description, github, figma, notion,
           localdir, status, createdAt, updatedAt
    FROM Project
    WHERE projectID = ?
  `).get(projectID)

  return project ? project as unknown as FetchProjectByIdResponse : null
}
