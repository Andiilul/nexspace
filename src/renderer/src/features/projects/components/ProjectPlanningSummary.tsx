type ProjectPlanningSummaryProps = {
  projectName: string;
  plannedCount: number;
  done: number;
  error: string;
};

export default function ProjectPlanningSummary({
  projectName,
  plannedCount,
  done,
  error,
}: ProjectPlanningSummaryProps) {
  const percentage = plannedCount ? Math.round((done / plannedCount) * 100) : 0;
  return (
    <>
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
          {done} dari {plannedCount} task terencana selesai
        </span>
        <strong>{percentage}%</strong>
      </div>
      <div
        className="rm-progress"
        role="progressbar"
        aria-label="Progress task"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <div style={{ width: `${percentage}%` }} />
      </div>
    </>
  );
}
