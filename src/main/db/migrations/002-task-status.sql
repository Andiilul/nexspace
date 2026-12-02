-- Preserve work already started/completed. Only backlog + todo becomes backlog.
CREATE TABLE ProjectTask_v2 (
  taskID TEXT PRIMARY KEY NOT NULL,
  projectID TEXT NOT NULL REFERENCES Project(projectID) ON DELETE CASCADE,
  milestoneID TEXT,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  dueDate TEXT,
  status TEXT NOT NULL DEFAULT 'todo'
    CHECK (status IN ('backlog', 'todo', 'doing', 'done')),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY (projectID, milestoneID)
    REFERENCES ProjectMilestone(projectID, milestoneID) ON DELETE NO ACTION
);

INSERT INTO ProjectTask_v2
  (taskID, projectID, milestoneID, name, description, dueDate, status, createdAt, updatedAt)
SELECT taskID, projectID, milestoneID, name, description, dueDate,
  CASE WHEN scope = 'backlog' AND status = 'todo' THEN 'backlog' ELSE status END,
  createdAt, updatedAt
FROM ProjectTask;

DROP TRIGGER detach_tasks_before_milestone_delete;
DROP TABLE ProjectTask;
ALTER TABLE ProjectTask_v2 RENAME TO ProjectTask;

CREATE INDEX task_project_milestone ON ProjectTask(projectID, milestoneID);
CREATE INDEX task_milestone ON ProjectTask(milestoneID);

CREATE TRIGGER detach_tasks_before_milestone_delete
BEFORE DELETE ON ProjectMilestone
FOR EACH ROW
BEGIN
  UPDATE ProjectTask
  SET milestoneID = NULL,
      updatedAt = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  WHERE projectID = OLD.projectID AND milestoneID = OLD.milestoneID;
END;
