import { useState } from "react";

import { Navigate, useParams } from "react-router";
import { useProjectDetails } from "./ProjectDetailPage";
import "./project-planning.css";
import ProjectMilestoneCard from "../components/ProjectMilestoneCard";
import ProjectCanvasPage from './ProjectCanvasPage';
import type { ProjectMilestone, ProjectTask } from "../../../../../shared/types/project";

type Status = ProjectTask["status"];
const statuses: { value: Status; label: string }[] = [
	{ value: "backlog", label: "Backlog" },
	{ value: "todo", label: "Todo" },
	{ value: "doing", label: "Doing" },
	{ value: "done", label: "Done" },
];
export default function ProjectPlanningPage() {
	const { details, refresh } = useProjectDetails();
	const tasks = details.tasks;
	const milestones = details.milestones;
	return (
		<PlanningWorkspace
			key={details.project.projectID}
			projectID={details.project.projectID}
			projectName={details.project.name}
			initialTasks={tasks}
			milestones={milestones}
			refresh={refresh}
		/>
	);
}
function PlanningWorkspace({
	projectID,
	projectName,
	initialTasks,
	milestones,
	refresh,
}: {
	projectID: string;
	projectName: string;
	initialTasks: ProjectTask[];
	milestones: ProjectMilestone[];
	refresh: () => Promise<void>;
}) {
	const tasks = initialTasks;
	const { planningView: view } = useParams();
	const [filter, setFilter] = useState("all");
	const [selected, setSelected] = useState(milestones[0]?.milestoneID ?? "");
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const planned = tasks.filter((task) => task.status !== "backlog");
	const done = planned.filter((task) => task.status === "done").length;
	const visibleTasks = tasks.filter(
		(task) =>
			filter === "all" ||
			(filter === "none" ? !task.milestoneID : task.milestoneID === filter),
	);
	const selectedMilestone = milestones.find(
		(milestone) => milestone.milestoneID === selected,
	);
	const milestoneTasks = tasks.filter((task) => task.milestoneID === selected);

	async function setStatus(id: string, status: Status) {
		if (saving) return;
		setSaving(true);
		setError("");
		try {
			await window.nexspace.projects.setTaskStatus(projectID, id, status);
			await refresh();
		} catch (error) {
			setError(
				error instanceof Error ? error.message : "Gagal menyimpan task.",
			);
		} finally {
			setSaving(false);
		}
	}
	function taskRow(task: ProjectTask) {
		return (
			<div className="rm-task" key={task.taskID}>
				<label className="rm-check">
					<input
						disabled={saving}
						type="checkbox"
						aria-label={`Selesaikan ${task.name}`}
						checked={task.status === "done"}
						onChange={(event) =>
							setStatus(task.taskID, event.target.checked ? "done" : "todo")
						}
					/>
					<span>
						<small>{task.taskID}</small>
						<span className={task.status === "done" ? "rm-done" : ""}>
							{task.name}
						</span>
					</span>
				</label>
				<select
					disabled={saving}
					aria-label={`Status ${task.name}`}
					value={task.status}
					onChange={(event) => setStatus(task.taskID, event.target.value as Status)}
				>
					{statuses.map((status) => (
						<option key={status.value} value={status.value}>
							{status.label}
						</option>
					))}
				</select>
			</div>
		);
	}

	if (view === "canvas") return <ProjectCanvasPage />;
	if (view !== "roadmap" && view !== "kanban")
		return <Navigate to="../planning/roadmap" replace />;

	return (
		<div className="rm-demo">
			<div className="page-heading">
				<div>
					<p className="eyebrow">PLANNING</p>
					<h1>{projectName}</h1>
					<p className="muted">
						Satu kumpulan task, dua cara melihat pekerjaan.
					</p>
				</div>
			</div>
			{error && <p role="alert">{error}</p>}
			<div className="rm-overall" aria-live="polite">
				<span>
					{done} dari {planned.length} task terencana selesai
				</span>
				<strong>
					{planned.length ? Math.round((done / planned.length) * 100) : 0}%
				</strong>
			</div>
			<Progress done={done} total={planned.length} label="Progress task" />

			{view === "roadmap" ? (
				<>
					<div className="rm-caption">
						<h2>Target apa yang ingin dicapai?</h2>
						<p>
							Setiap milestone adalah hasil penting, dengan task sebagai
							pekerjaan untuk mencapainya. Pilih tahap untuk melihat detail.
						</p>
					</div>
					<div className="rm-milestones">
						{milestones.map((milestone) => {

							return (
								<ProjectMilestoneCard
                  key={milestone.milestoneID}
									milestone={milestone}
									tasks={tasks}
									selected={selected === milestone.milestoneID}
									onOpen={(item) => setSelected(item.milestoneID)}
								/>
							);
						})}
					</div>
					{selectedMilestone && (
						<section className="rm-detail">
							<div className="section-heading">
								<h2>{selectedMilestone.name}</h2>
								<span className="count">{milestoneTasks.length} task</span>
							</div>
							<p className="rm-criteria">
								Hasil yang diharapkan: {selectedMilestone.description}
							</p>
							{milestoneTasks.map(taskRow)}
						</section>
					)}
					<p className="rm-footnote">
						Ada {tasks.filter((task) => !task.milestoneID).length} task tanpa
						milestone. Task tetap valid dan dapat dilihat di Kanban.
					</p>
				</>
			) : (
				<>
					<div className="rm-board-heading">
						<div className="rm-caption">
							<h2>Pekerjaannya sudah sampai mana?</h2>
							<p>
								Kolom mengelompokkan task berdasarkan status, bukan target. Ubah
								status kartu untuk memindahkannya.
							</p>
						</div>
						<label className="rm-filter">
							Milestone
							<select
								disabled={saving}
								aria-label="Filter milestone"
								value={filter}
								onChange={(event) => setFilter(event.target.value)}
							>
								<option value="all">Semua milestone</option>
								{milestones.map((milestone) => (
									<option key={milestone.milestoneID} value={milestone.milestoneID}>
										Milestone: {milestone.name}
									</option>
								))}
								<option value="none">Tanpa milestone</option>
							</select>
						</label>
					</div>
					<div className="rm-board">
						{statuses.map((status) => (
							<section className="rm-column" key={status.value}>
								<div className="section-heading">
									<h3>{status.label}</h3>
									<span className="count">
										{
											visibleTasks.filter(
												(task) => task.status === status.value,
											).length
										}
									</span>
								</div>
								{visibleTasks
									.filter((task) => task.status === status.value)
									.map((task) => (
										<article className="rm-board-card" key={task.taskID}>
											<small>{task.taskID}</small>
											<h3>{task.name}</h3>
											<span className="rm-milestone-tag">
												{milestones.find((item) => item.milestoneID === task.milestoneID)
													?.name ?? "Tanpa milestone"}
											</span>
											<label className="rm-card-status">
												Status
												<select
													disabled={saving}
													aria-label={`Status ${task.name}`}
													value={task.status}
													onChange={(event) =>
														setStatus(task.taskID, event.target.value as Status)
													}
												>
													{statuses.map((item) => (
														<option key={item.value} value={item.value}>
															{item.label}
														</option>
													))}
												</select>
											</label>
										</article>
									))}
								{!visibleTasks.some((task) => task.status === status.value) && (
									<p className="rm-empty">Belum ada task di kolom ini.</p>
								)}
							</section>
						))}
					</div>
				</>
			)}
			{!tasks.length && <p>Belum ada task pada project ini.</p>}
		</div>
	);
}

function Progress({
	done,
	total,
	label,
}: {
	done: number;
	total: number;
	label: string;
}) {
	const percent = total ? Math.round((done / total) * 100) : 0;
	return (
		<div
			className="rm-progress"
			role="progressbar"
			aria-label={label}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={percent}
		>
			<div style={{ width: `${percent}%` }} />
		</div>
	);
}
