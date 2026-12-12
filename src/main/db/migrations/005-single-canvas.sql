-- Preserve legacy boards before enforcing a single board per project.
CREATE TABLE ProjectCanvasArchive AS SELECT * FROM ProjectCanvas WHERE projectID IN (
  SELECT projectID FROM ProjectCanvas GROUP BY projectID HAVING COUNT(*) > 1
);
DELETE FROM ProjectCanvas WHERE canvasID NOT IN (
  SELECT canvasID FROM (
    SELECT canvasID, ROW_NUMBER() OVER (PARTITION BY projectID ORDER BY updatedAt DESC, createdAt DESC, canvasID) AS position
    FROM ProjectCanvas
  ) WHERE position = 1
);
CREATE UNIQUE INDEX canvas_one_per_project ON ProjectCanvas(projectID);
ALTER TABLE ProjectCanvas ADD COLUMN background TEXT NOT NULL DEFAULT '#FFFFFF'
  CHECK (length(background) = 7 AND background GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]');
CREATE TRIGGER delete_archived_canvases AFTER DELETE ON Project
BEGIN DELETE FROM ProjectCanvasArchive WHERE projectID = OLD.projectID; END;
