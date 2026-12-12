import type { DatabaseSync } from "node:sqlite";

// Fixed IDs make repeated runs safe. Existing example projects are left untouched.
const completeProjectID = "seed-get-started";
const timestamp = "2026-11-30T00:00:00.000Z";

function richText(text: string): string {
  // Example document format; adapt when the rich text editor is selected.
  return JSON.stringify({
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text }] }],
  });
}

export function seedDatabase(db: DatabaseSync): { createdProjects: number } {
  let createdProjects = 0;
  db.exec("BEGIN IMMEDIATE");
  try {
    const exists = db.prepare(
      "SELECT projectID FROM Project WHERE projectID = ?",
    );
    const insertProject = db.prepare(`
      INSERT INTO Project (projectID, name, description, status, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const project of [
      { id: "seed-personal-website", name: "Personal Website" },
      { id: "seed-reading-tracker", name: "Reading Tracker" },
      { id: "seed-playground", name: "Playground" },
    ]) {
      if (exists.get(project.id)) continue;
      insertProject.run(
        project.id,
        project.name,
        "",
        "planning",
        timestamp,
        timestamp,
      );
      createdProjects++;
    }

    if (!exists.get(completeProjectID)) {
      insertProject.run(
        completeProjectID,
        "Get Started",
        "Explore a complete example: milestones, tasks, progress notes, and a connected canvas.",
        "in_progress",
        timestamp,
        timestamp,
      );
      createdProjects++;

      const insertMilestone = db.prepare(`
        INSERT INTO ProjectMilestone
          (milestoneID, projectID, name, description, dueDate, status, "order", createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const milestone of [
        {
          order: 0,
          id: "seed-discover",
          name: "Explore your workspace",
          description: "Find your way around projects and planning.",
          dueDate: "2026-12-01",
          status: "completed",
        },
        {
          order: 1,
          id: "seed-plan",
          name: "Plan your next steps",
          description: "Connect tasks, notes, and milestones.",
          dueDate: "2026-12-07",
          status: "in_progress",
        },
        {
          order: 2,
          id: "seed-review",
          name: "Review your work",
          description: "Check the results before approving the project.",
          dueDate: "2026-12-14",
          status: "not_started",
        },
      ]) {
        insertMilestone.run(
          milestone.id,
          completeProjectID,
          milestone.name,
          milestone.description,
          milestone.dueDate,
          milestone.status,
          milestone.order,
          timestamp,
          timestamp,
        );
      }

      const insertTask = db.prepare(`
        INSERT INTO ProjectTask
          (taskID, projectID, milestoneID, name, description, dueDate, status, "order", createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const taskOrder: Record<string, number> = {};
      for (const task of [
        {
          id: "seed-task-explore",
          milestone: "seed-discover",
          name: "Explore the project sidebar",
          description:
            "Visit Overview, Planning, Progress Notes, and Directory.",
          dueDate: "2026-12-01",
          status: "done",
        },
        {
          id: "seed-task-roadmap",
          milestone: "seed-discover",
          name: "Read the example milestones",
          description: "Milestones describe outcomes; tasks describe the work.",
          dueDate: null,
          status: "done",
        },
        {
          id: "seed-task-plan",
          milestone: "seed-plan",
          name: "Plan the next session",
          description: "Choose one small step to work on next.",
          dueDate: "2026-12-05",
          status: "doing",
        },
        {
          id: "seed-task-notes",
          milestone: "seed-plan",
          name: "Write a progress note",
          description:
            "Record what is done, what is blocked, and what comes next.",
          dueDate: null,
          status: "todo",
        },
        {
          id: "seed-task-review",
          milestone: "seed-review",
          name: "Review completed work",
          description: "Check the outcome before approving the project.",
          dueDate: "2026-12-14",
          status: "todo",
        },
        {
          id: "seed-task-idea",
          milestone: null,
          name: "Try a different canvas layout",
          description: "An optional idea in the backlog, without a milestone.",
          dueDate: null,
          status: "backlog",
        },
      ]) {
        insertTask.run(
          task.id,
          completeProjectID,
          task.milestone,
          task.name,
          task.description,
          task.dueDate,
          task.status,
          taskOrder[task.status] ?? 0,
          timestamp,
          timestamp,
        );
        taskOrder[task.status] = (taskOrder[task.status] ?? 0) + 1;
      }

      const insertNote = db.prepare(`
        INSERT INTO ProjectNotes (noteID, projectID, title, content, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      insertNote.run(
        "seed-note-welcome",
        completeProjectID,
        "Welcome to your workspace",
        richText(
          "This is a sample project. The first milestone is complete. Next, plan a small task and leave yourself a note.",
        ),
        "2026-11-29T08:00:00.000Z",
        "2026-11-29T08:00:00.000Z",
      );
      insertNote.run(
        "seed-note-next",
        completeProjectID,
        "Where to pick things up",
        richText(
          "Explored the sidebar and milestones. Next session: finish planning the next step, then write a progress note. Canvas data is included even though its UI is not available yet.",
        ),
        timestamp,
        timestamp,
      );

      const nodes = [
        {
          nodeID: "seed-node-welcome",
          type: "note",
          x: 40,
          y: 60,
          width: 280,
          height: 180,
          color: "#C0ED82",
          content: richText(
            "Start here: pick one small step. Connect ideas to tasks using arrows.",
          ),
        },
        {
          nodeID: "seed-node-explore",
          type: "task",
          x: 420,
          y: 60,
          width: 280,
          height: 140,
          color: "#8BBBF4",
          taskID: "seed-task-explore",
        },
        {
          nodeID: "seed-node-plan",
          type: "task",
          x: 420,
          y: 280,
          width: 280,
          height: 140,
          color: "#C0ED82",
          taskID: "seed-task-plan",
        },
        {
          nodeID: "seed-node-note",
          type: "note",
          x: 40,
          y: 330,
          width: 280,
          height: 180,
          color: "#BEA0F3",
          content: richText(
            "Keep ideas here. Canvas notes are separate from Progress Notes and do not affect task progress.",
          ),
        },
        {
          nodeID: "seed-node-review",
          type: "task",
          x: 800,
          y: 280,
          width: 280,
          height: 140,
          color: null,
          taskID: "seed-task-review",
        },
      ];
      const edges = [
        {
          edgeID: "seed-edge-start",
          sourceNodeID: "seed-node-welcome",
          targetNodeID: "seed-node-explore",
          sourceHandle: null,
          targetHandle: null,
          label: "Explore",
          color: "#8BBBF4",
        },
        {
          edgeID: "seed-edge-plan",
          sourceNodeID: "seed-node-explore",
          targetNodeID: "seed-node-plan",
          sourceHandle: null,
          targetHandle: null,
          label: "Next step",
          color: "#C0ED82",
        },
        {
          edgeID: "seed-edge-idea",
          sourceNodeID: "seed-node-note",
          targetNodeID: "seed-node-plan",
          sourceHandle: null,
          targetHandle: null,
          label: "Turn ideas into work",
          color: "#BEA0F3",
        },
        {
          edgeID: "seed-edge-review",
          sourceNodeID: "seed-node-plan",
          targetNodeID: "seed-node-review",
          sourceHandle: null,
          targetHandle: null,
          label: "Review",
          color: null,
        },
      ];
      db.prepare(
        `
        INSERT INTO ProjectCanvas
          (canvasID, projectID, name, nodes, edges, viewport, schemaVersion, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      ).run(
        "seed-canvas-start",
        completeProjectID,
        "Your first canvas",
        JSON.stringify(nodes),
        JSON.stringify(edges),
        JSON.stringify({ x: 0, y: 0, zoom: 0.85 }),
        1,
        timestamp,
        timestamp,
      );
    }

    db.exec("COMMIT");
    return { createdProjects };
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
