import { useState } from 'react'

import { Navigate, useParams } from 'react-router'
import { useProjectDetails } from './ProjectDetailPage'
import './project-planning.css'

type Status = 'todo' | 'doing' | 'done'
type PlanningTask = { id: string; title: string; milestoneId: string | null; status: Status; scope: 'backlog' | 'committed' }
const statuses: { value: Status; label: string }[] = [
  { value: 'todo', label: 'Todo' }, { value: 'doing', label: 'Doing' }, { value: 'done', label: 'Done' },
]
type Milestone = { id: string; title: string; outcome: string; target: string; criteria: string }

export default function ProjectPlanningPage() {
  const { details, refresh } = useProjectDetails()
  const tasks = details.tasks.map((task) => ({ id: task.taskID, title: task.name, milestoneId: task.milestoneID, status: task.status, scope: task.scope }))
  const milestones = details.milestones.map((item) => ({ id: item.milestoneID, title: item.name, outcome: item.description, target: item.dueDate ?? 'No due date', criteria: item.description }))
  return <PlanningWorkspace key={details.project.projectID} projectID={details.project.projectID} projectName={details.project.name} initialTasks={tasks} milestones={milestones} refresh={refresh} canvasCount={details.canvases.length} />
}
function PlanningWorkspace({ projectID, projectName, initialTasks, milestones, refresh, canvasCount }: {
  projectID: string; projectName: string; initialTasks: PlanningTask[]; milestones: Milestone[]; refresh: () => Promise<void>; canvasCount: number
}) {
  const tasks = initialTasks
  const { planningView: view } = useParams()
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(milestones[0]?.id ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const committed = tasks.filter((task) => task.scope === 'committed')
  const done = committed.filter((task) => task.status === 'done').length
  const visibleTasks = tasks.filter((task) => filter === 'all' || (filter === 'none' ? !task.milestoneId : task.milestoneId === filter))
  const selectedMilestone = milestones.find((milestone) => milestone.id === selected)
  const milestoneTasks = tasks.filter((task) => task.milestoneId === selected)

  async function setStatus(id: string, status: Status) {
    if (saving) return
    setSaving(true); setError('')
    try {
      await window.nexspace.projects.setTaskStatus(projectID, id, status)
      await refresh()
    } catch (error) { setError(error instanceof Error ? error.message : 'Gagal menyimpan task.') }
    finally { setSaving(false) }
  }
  function taskRow(task: PlanningTask) {
    return <div className="rm-task" key={task.id}>
      <label className="rm-check"><input disabled={saving} type="checkbox" aria-label={`Selesaikan ${task.title}`} checked={task.status === 'done'} onChange={(event) => setStatus(task.id, event.target.checked ? 'done' : 'todo')} /><span><small>{task.id}</small><span className={task.status === 'done' ? 'rm-done' : ''}>{task.title}</span></span></label>
      <select disabled={saving} aria-label={`Status ${task.title}`} value={task.status} onChange={(event) => setStatus(task.id, event.target.value as Status)}>{statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select>
    </div>
  }

  if (view === 'canvas') return <p>{canvasCount} canvas tersimpan. Tampilan canvas belum tersedia.</p>
  if (view !== 'roadmap' && view !== 'kanban') return <Navigate to="../planning/roadmap" replace />

  return <div className="rm-demo">
    <div className="page-heading"><div><p className="eyebrow">PLANNING</p><h1>{projectName}</h1><p className="muted">Satu kumpulan task, dua cara melihat pekerjaan.</p></div></div>
    {error && <p role="alert">{error}</p>}
    <div className="rm-overall" aria-live="polite"><span>{done} dari {committed.length} task dalam scope selesai</span><strong>{(committed.length ? Math.round(done / committed.length * 100) : 0)}%</strong></div>
    <Progress done={done} total={committed.length} label="Progress task" />

    {view === 'roadmap' ? <>
      <div className="rm-caption"><h2>Target apa yang ingin dicapai?</h2><p>Setiap milestone adalah hasil penting, dengan task sebagai pekerjaan untuk mencapainya. Pilih tahap untuk melihat detail.</p></div>
      <div className="rm-milestones">{milestones.map((milestone, index) => {
        const items = tasks.filter((task) => task.milestoneId === milestone.id)
        const complete = items.filter((task) => task.status === 'done').length
        return <button key={milestone.id} className={`rm-milestone ${selected === milestone.id ? 'is-selected' : ''}`} aria-pressed={selected === milestone.id} onClick={() => setSelected(milestone.id)}>
          <div className="rm-stage"><span>{complete === items.length ? '✓' : String(index + 1).padStart(2, '0')}</span><small>{milestone.target}</small></div><h3>{milestone.title}</h3><p>{milestone.outcome}</p><Progress done={complete} total={items.length} label={`Progress ${milestone.title}`} /><small>{complete}/{items.length} task selesai · {complete === items.length ? 'Target tercapai' : complete ? 'Sedang dikerjakan' : 'Belum dimulai'}</small>
        </button>
      })}</div>
      {selectedMilestone && <section className="rm-detail"><div className="section-heading"><h2>{selectedMilestone.title}</h2><span className="count">{milestoneTasks.length} task</span></div><p className="rm-criteria">Hasil yang diharapkan: {selectedMilestone.criteria}</p>{milestoneTasks.map(taskRow)}</section>}
      <p className="rm-footnote">Ada {tasks.filter((task) => !task.milestoneId).length} task tanpa milestone. Task tetap valid dan dapat dilihat di Kanban.</p>
    </> : <>
      <div className="rm-board-heading"><div className="rm-caption"><h2>Pekerjaannya sudah sampai mana?</h2><p>Kolom mengelompokkan task berdasarkan status, bukan target. Ubah status kartu untuk memindahkannya.</p></div><label className="rm-filter">Milestone<select disabled={saving} aria-label="Filter milestone" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Semua milestone</option>{milestones.map((milestone) => <option key={milestone.id} value={milestone.id}>{milestone.title}</option>)}<option value="none">Tanpa milestone</option></select></label></div>
      <div className="rm-board">{statuses.map((status) => <section className="rm-column" key={status.value}><div className="section-heading"><h3>{status.label}</h3><span className="count">{visibleTasks.filter((task) => task.status === status.value).length}</span></div>{visibleTasks.filter((task) => task.status === status.value).map((task) => <article className="rm-board-card" key={task.id}><small>{task.id}</small><h3>{task.title}</h3><span className="rm-milestone-tag">{milestones.find((item) => item.id === task.milestoneId)?.title ?? 'Tanpa milestone'}</span><label className="rm-card-status">Status<select disabled={saving} aria-label={`Status ${task.title}`} value={task.status} onChange={(event) => setStatus(task.id, event.target.value as Status)}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label></article>)}{!visibleTasks.some((task) => task.status === status.value) && <p className="rm-empty">Belum ada task di kolom ini.</p>}</section>)}</div>
    </>}
    {!tasks.length && <p>Belum ada task pada project ini.</p>}
    <div className="rm-notice rm-bottom">Milestone = tujuan. Kanban = status pengerjaan. Keduanya merujuk task yang sama. Semua task selesai belum berarti project disetujui Finished.</div>
  </div>
}

function Progress({ done, total, label }: { done: number; total: number; label: string }) {
  const percent = total ? Math.round(done / total * 100) : 0
  return <div className="rm-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><div style={{ width: `${percent}%` }} /></div>
}
