CREATE TABLE Profile (
  profileID TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  avatar TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE Project (
  projectID TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  github TEXT,
  figma TEXT,
  notion TEXT,
  localdir TEXT,
  status TEXT NOT NULL DEFAULT 'planning'
    CHECK (status IN ('planning', 'in_progress', 'completed', 'approved', 'archived')),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE ProjectMilestone (
  milestoneID TEXT PRIMARY KEY NOT NULL,
  projectID TEXT NOT NULL REFERENCES Project(projectID) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  dueDate TEXT,
  status TEXT NOT NULL DEFAULT 'not_started'
    CHECK (status IN ('not_started', 'in_progress', 'completed')),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  UNIQUE (projectID, milestoneID)
);

CREATE TABLE ProjectTask (
  taskID TEXT PRIMARY KEY NOT NULL,
  projectID TEXT NOT NULL REFERENCES Project(projectID) ON DELETE CASCADE,
  milestoneID TEXT,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  dueDate TEXT,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),
  scope TEXT NOT NULL DEFAULT 'backlog' CHECK (scope IN ('backlog', 'committed')),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY (projectID, milestoneID)
    REFERENCES ProjectMilestone(projectID, milestoneID) ON DELETE NO ACTION
);
CREATE INDEX task_project_milestone ON ProjectTask(projectID, milestoneID);
CREATE INDEX task_milestone ON ProjectTask(milestoneID);

CREATE TABLE ProjectNotes (
  noteID TEXT PRIMARY KEY NOT NULL,
  projectID TEXT NOT NULL REFERENCES Project(projectID) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL CHECK (json_valid(content)),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX notes_project_created ON ProjectNotes(projectID, createdAt);

CREATE TABLE ProjectCanvas (
  canvasID TEXT PRIMARY KEY NOT NULL,
  projectID TEXT NOT NULL REFERENCES Project(projectID) ON DELETE CASCADE,
  name TEXT NOT NULL,
  nodes TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(nodes) AND json_type(nodes) = 'array'),
  edges TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(edges) AND json_type(edges) = 'array'),
  viewport TEXT NOT NULL DEFAULT '{"x":0,"y":0,"zoom":1}'
    CHECK (json_valid(viewport) AND json_type(viewport) = 'object'),
  schemaVersion INTEGER NOT NULL DEFAULT 1 CHECK (schemaVersion >= 1),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX canvas_project ON ProjectCanvas(projectID);

-- Preserve tasks and their owning project when a milestone is removed.
CREATE TRIGGER detach_tasks_before_milestone_delete
BEFORE DELETE ON ProjectMilestone
FOR EACH ROW
BEGIN
  UPDATE ProjectTask
  SET milestoneID = NULL,
      updatedAt = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  WHERE projectID = OLD.projectID AND milestoneID = OLD.milestoneID;
END;
