import { HashRouter, Navigate, Route, Routes } from 'react-router'
import AppLayout from '../components/layout/AppLayout'
import HomePage from '../features/home/pages/HomePage'
import ProjectsPage from '../features/projects/pages/ProjectsPage'
import SettingsPage from '../features/settings/pages/SettingsPage'
import ProfilePage from '../features/profile/pages/ProfilePage'
import RoadmapMockPage from '../features/planning/pages/RoadmapMockPage'

export default function AppRouter() {
  return <HashRouter><Routes><Route element={<AppLayout />}>
    <Route index element={<HomePage />} />
    <Route path="projects" element={<ProjectsPage />} />
    <Route path="projects/:projectId/roadmap" element={<RoadmapMockPage />} />
    <Route path="settings" element={<SettingsPage />} />
    <Route path="profile" element={<ProfilePage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Route></Routes></HashRouter>
}
