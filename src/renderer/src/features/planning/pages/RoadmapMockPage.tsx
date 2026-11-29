import { useState } from 'react'
import { Button } from '@chakra-ui/react'
import { Link, useParams } from 'react-router'
import { useWorkspace } from '../../../app/workspace'
import './roadmap-mock.css'

type Status = 'todo' | 'doing' | 'done'
type DemoTask = { id: string; title: string; milestoneId: string | null; status: Status }
const statuses: { value: Status; label: string }[] = [
  { value: 'todo', label: 'Todo' }, { value: 'doing', label: 'Doing' }, { value: 'done', label: 'Done' },
]
const milestones = [
  { id: 'setup', title: 'Fondasi siap', outcome: 'Aplikasi bisa dijalankan dengan navigasi dasar.', target: 'Tahap 1', criteria: 'Build berhasil dan halaman utama bisa dibuka.' },
  { id: 'mvp', title: 'MVP siap diuji', outcome: 'Pengguna bisa mencatat dan menyelesaikan pekerjaan.', target: 'Tahap 2', criteria: 'Task bisa dibuat, diperbarui, dan dipulihkan setelah restart.' },
  { id: 'release', title: 'Rilis beta siap', outcome: 'Aplikasi siap dibagikan untuk uji pengguna.', target: 'Tahap 3', criteria: 'Backup dan installer sudah diperiksa.' },
]
const seed: DemoTask[] = [
  { id: 'T-01', title: 'Setup Electron dan React', milestoneId: 'setup', status: 'done' },
  { id: 'T-02', title: 'Buat navigasi halaman', milestoneId: 'setup', status: 'done' },
  { id: 'T-03', title: 'Buat daftar task', milestoneId: 'mvp', status: 'done' },
  { id: 'T-04', title: 'Hubungkan checkbox dengan progress', milestoneId: 'mvp', status: 'doing' },
  { id: 'T-05', title: 'Simpan data project lokal', milestoneId: 'mvp', status: 'todo' },
  { id: 'T-06', title: 'Uji backup dan pemulihan', milestoneId: 'release', status: 'todo' },
  { id: 'T-07', title: 'Build dan uji installer', milestoneId: 'release', status: 'todo' },
  { id: 'T-08', title: 'Rapikan teks bantuan', milestoneId: null, status: 'todo' },
]

export default function RoadmapMockPage() {
  const { projectId } = useParams()
  const { projects } = useWorkspace()
  const project = projects.find((item) => item.id === projectId)
  // The route is keyed by projectId so a different project's demo starts fresh.
  return project ? <RoadmapDemo key={project.id} projectName={project.name} /> : (
    <div className="empty-state"><h1>Project tidak ditemukan</h1><Link to="/projects">Kembali ke Projects</Link></div>
  )
}

function RoadmapDemo({ projectName }: { projectName: string }) {
  const [tasks, setTasks] = useState<DemoTask[]>(seed)
  const [view, setView] = useState<'roadmap' | 'board'>('roadmap')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState('mvp')
  const done = tasks.filter((task) => task.status === 'done').length
  const visibleTasks = tasks.filter((task) => filter === 'all' || (filter === 'none' ? !task.milestoneId : task.milestoneId === filter))
  const selectedMilestone = milestones.find((milestone) => milestone.id === selected)!
  const milestoneTasks = tasks.filter((task) => task.milestoneId === selected)

  function setStatus(id: string, status: Status) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, status } : task))
  }
  function taskRow(task: DemoTask) {
    return <div className="rm-task" key={task.id}>
      <label className="rm-check"><input type="checkbox" aria-label={`Selesaikan ${task.title}`} checked={task.status === 'done'} onChange={(event) => setStatus(task.id, event.target.checked ? 'done' : 'todo')} /><span><small>{task.id}</small><span className={task.status === 'done' ? 'rm-done' : ''}>{task.title}</span></span></label>
      <select aria-label={`Status ${task.title}`} value={task.status} onChange={(event) => setStatus(task.id, event.target.value as Status)}>{statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select>
    </div>
  }

  return <div className="rm-demo">
    <Link to="/projects" className="rm-back">← Kembali ke Projects</Link>
    <div className="page-heading"><div><p className="eyebrow">PLANNING · CONTOH INTERAKTIF</p><h1>{projectName}</h1><p className="muted">Satu kumpulan task, dua cara melihat pekerjaan.</p></div><Button variant="outline" onClick={() => { setTasks(seed); setFilter('all'); setSelected('mvp') }}>Reset contoh</Button></div>
    <div className="rm-notice">Mock saja · data contoh untuk project ini, tidak mengubah status atau task project asli. Perubahan direset saat keluar halaman.</div>
    <div className="rm-overall" aria-live="polite"><span>{done} dari {tasks.length} task selesai</span><strong>{Math.round(done / tasks.length * 100)}%</strong></div>
    <Progress done={done} total={tasks.length} label="Progress task contoh" />
    <div className="rm-controls"><div className="filter-tabs" aria-label="Tampilan planning"><button aria-pressed={view === 'roadmap'} className={view === 'roadmap' ? 'selected' : ''} onClick={() => setView('roadmap')}>Roadmap / Milestone</button><button aria-pressed={view === 'board'} className={view === 'board' ? 'selected' : ''} onClick={() => setView('board')}>Kanban Board</button></div></div>

    {view === 'roadmap' ? <>
      <div className="rm-caption"><h2>Target apa yang ingin dicapai?</h2><p>Setiap milestone adalah hasil penting, dengan task sebagai pekerjaan untuk mencapainya. Pilih tahap untuk melihat detail.</p></div>
      <div className="rm-milestones">{milestones.map((milestone, index) => {
        const items = tasks.filter((task) => task.milestoneId === milestone.id)
        const complete = items.filter((task) => task.status === 'done').length
        return <button key={milestone.id} className={`rm-milestone ${selected === milestone.id ? 'is-selected' : ''}`} aria-pressed={selected === milestone.id} onClick={() => setSelected(milestone.id)}>
          <div className="rm-stage"><span>{complete === items.length ? '✓' : String(index + 1).padStart(2, '0')}</span><small>{milestone.target}</small></div><h3>{milestone.title}</h3><p>{milestone.outcome}</p><Progress done={complete} total={items.length} label={`Progress ${milestone.title}`} /><small>{complete}/{items.length} task selesai · {complete === items.length ? 'Target tercapai' : complete ? 'Sedang dikerjakan' : 'Belum dimulai'}</small>
        </button>
      })}</div>
      <section className="rm-detail"><div className="section-heading"><h2>{selectedMilestone.title}</h2><span className="count">{milestoneTasks.length} task</span></div><p className="rm-criteria">Hasil yang diharapkan: {selectedMilestone.criteria}</p>{milestoneTasks.map(taskRow)}</section>
      <p className="rm-footnote">Ada {tasks.filter((task) => !task.milestoneId).length} task tanpa milestone. Task tetap valid dan dapat dilihat di Kanban.</p>
    </> : <>
      <div className="rm-board-heading"><div className="rm-caption"><h2>Pekerjaannya sudah sampai mana?</h2><p>Kolom mengelompokkan task berdasarkan status, bukan target. Ubah status kartu untuk memindahkannya.</p></div><label className="rm-filter">Milestone<select aria-label="Filter milestone" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Semua milestone</option>{milestones.map((milestone) => <option key={milestone.id} value={milestone.id}>{milestone.title}</option>)}<option value="none">Tanpa milestone</option></select></label></div>
      <div className="rm-board">{statuses.map((status) => <section className="rm-column" key={status.value}><div className="section-heading"><h3>{status.label}</h3><span className="count">{visibleTasks.filter((task) => task.status === status.value).length}</span></div>{visibleTasks.filter((task) => task.status === status.value).map((task) => <article className="rm-board-card" key={task.id}><small>{task.id}</small><h3>{task.title}</h3><span className="rm-milestone-tag">{milestones.find((item) => item.id === task.milestoneId)?.title ?? 'Tanpa milestone'}</span><label className="rm-card-status">Status<select aria-label={`Status ${task.title}`} value={task.status} onChange={(event) => setStatus(task.id, event.target.value as Status)}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label></article>)}{!visibleTasks.some((task) => task.status === status.value) && <p className="rm-empty">Belum ada task di kolom ini.</p>}</section>)}</div>
    </>}
    <div className="rm-notice rm-bottom">Milestone = tujuan. Kanban = status pengerjaan. Keduanya merujuk task yang sama. Semua task selesai belum berarti project disetujui Finished.</div>
  </div>
}

function Progress({ done, total, label }: { done: number; total: number; label: string }) {
  const percent = total ? Math.round(done / total * 100) : 0
  return <div className="rm-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><div style={{ width: `${percent}%` }} /></div>
}
