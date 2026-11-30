import { HashRouter, Navigate, Route, Routes } from 'react-router'
import AppLayout from '../components/layout/AppLayout'
import HomePage from '../features/home/pages/HomePage'
import ProjectsPage from '../features/projects/pages/ProjectsPage'
import SettingsPage from '../features/settings/pages/SettingsPage'
import ProfilePage from '../features/profile/pages/ProfilePage'
import ProjectDetailPage from '../features/projects/pages/ProjectDetailPage'
import ProjectOverviewPage from '../features/projects/pages/ProjectOverviewPage'
import ProjectPlanningPage from '../features/projects/pages/ProjectPlanningPage'
import ProjectDirectoryPage from '../features/projects/pages/ProjectDirectoryPage'

export default function AppRouter() {
  return <HashRouter><Routes><Route element={<AppLayout />}>
    <Route index element={<HomePage />} />
    <Route path="projects" element={<ProjectsPage />} />
    <Route path="projects/:projectId" element={<ProjectDetailPage />}>
      <Route index element={<Navigate to="overview" replace />} />
      <Route path="overview" element={<ProjectOverviewPage />} />
      <Route path="planning" element={<ProjectPlanningPage />} />
      <Route path="directory" element={<ProjectDirectoryPage />} />
      <Route path="roadmap" element={<Navigate to="../planning" replace />} />
    </Route>
    <Route path="settings" element={<SettingsPage />} />
    <Route path="profile" element={<ProfilePage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Route></Routes></HashRouter>
}
