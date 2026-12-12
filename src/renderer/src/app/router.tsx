import ProjectSettingsPage from "../features/projects/pages/ProjectSettingsPage";
import ProjectSourceControlPage from "../features/projects/pages/ProjectSourceControlPage";
import MyGitHubPage from "../features/github/pages/MyGitHubPage";
import {
  createHashRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
} from "react-router";
import AppLayout from "../components/layout/AppLayout";
import HomePage from "../features/home/pages/HomePage";
import ProjectsPage from "../features/projects/pages/ProjectsPage";
import SettingsPage from "../features/settings/pages/SettingsPage";
import ProfilePage from "../features/profile/pages/ProfilePage";
import ProjectDetailPage from "../features/projects/pages/ProjectDetailPage";
import ProjectOverviewPage from "../features/projects/pages/ProjectOverviewPage";
import ProjectRoadmapPage from "../features/projects/pages/ProjectRoadmapPage";
import ProjectKanbanPage from "../features/projects/pages/ProjectKanbanPage";
import ProjectTasksPage from "../features/projects/pages/ProjectTasksPage";
import ProjectCanvasPage from "../features/projects/pages/ProjectCanvasPage";
import ProjectDirectoryPage from "../features/projects/pages/ProjectDirectoryPage";
import ProjectProgressNotePage from "../features/projects/pages/ProjectProgressNotePage";

const router = createHashRouter(
  createRoutesFromElements(
    <Route element={<AppLayout />}>
      <Route index element={<HomePage />} />
      <Route path="github" element={<MyGitHubPage />} />
      <Route path="projects" element={<ProjectsPage />} />
      <Route path="projects/:projectId" element={<ProjectDetailPage />}>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<ProjectOverviewPage />} />
        <Route path="tasks" element={<ProjectTasksPage />} />
        <Route path="settings" element={<ProjectSettingsPage />} />
        <Route path="planning" element={<Navigate to="roadmap" replace />} />
        <Route path="planning/roadmap" element={<ProjectRoadmapPage />} />
        <Route path="planning/kanban" element={<ProjectKanbanPage />} />
        <Route path="planning/canvas" element={<ProjectCanvasPage />} />
        <Route path="source-control" element={<ProjectSourceControlPage />} />
        <Route path="directory" element={<ProjectDirectoryPage />} />
        <Route path="progress-notes" element={<ProjectProgressNotePage />} />
        <Route
          path="roadmap"
          element={<Navigate to="../planning/roadmap" replace />}
        />
      </Route>
      <Route path="settings" element={<SettingsPage />} />
      <Route path="profile" element={<ProfilePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>,
  ),
);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
