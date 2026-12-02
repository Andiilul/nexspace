ALTER TABLE ProjectMilestone
ADD COLUMN "order" INTEGER NOT NULL DEFAULT 0
CHECK ("order" >= 0 AND typeof("order") = 'integer');

-- Preserve the previous display order, independently for each project.
UPDATE ProjectMilestone
SET "order" = (
  SELECT count(*) FROM ProjectMilestone AS earlier
  WHERE earlier.projectID = ProjectMilestone.projectID
    AND (earlier.createdAt < ProjectMilestone.createdAt
      OR (earlier.createdAt = ProjectMilestone.createdAt
        AND earlier.milestoneID < ProjectMilestone.milestoneID))
);

CREATE INDEX milestone_project_order ON ProjectMilestone(projectID, "order");
