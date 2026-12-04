import { Navigate } from "react-router";

export default function ProjectKanbanPage() {
  return <Navigate to="../planning/roadmap?view=kanban" replace />;
}
