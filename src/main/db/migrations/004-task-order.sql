ALTER TABLE ProjectTask ADD COLUMN "order" INTEGER NOT NULL DEFAULT 0
CHECK ("order" >= 0 AND typeof("order") = 'integer');

UPDATE ProjectTask SET "order" = (
  SELECT count(*) FROM ProjectTask AS earlier
  WHERE earlier.projectID = ProjectTask.projectID AND earlier.status = ProjectTask.status
    AND (earlier.createdAt < ProjectTask.createdAt
      OR (earlier.createdAt = ProjectTask.createdAt AND earlier.taskID < ProjectTask.taskID))
);

CREATE INDEX task_project_status_order ON ProjectTask(projectID, status, "order");
