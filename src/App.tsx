import { Navigate, Route, Routes } from 'react-router-dom'
import { LabIndex } from './pages/lab/LabIndex'
import { LabLayout } from './pages/lab/LabLayout'
import { LayoutPage } from './pages/lab/Layout'
import { BreadcrumbsPage } from './pages/lab/Breadcrumbs'
import { NavigationPage } from './pages/lab/Navigation'
import { TablesPage } from './pages/lab/Tables'
import { DashboardPage } from './pages/lab/Dashboard'
import { MotionPage } from './pages/lab/Motion'
import { TypographyPage } from './pages/lab/Typography'

export function App() {
  return (
    <Routes>
      <Route path="/lab" element={<LabLayout />}>
        <Route index element={<LabIndex />} />
        <Route path="typography" element={<TypographyPage />} />
        <Route path="layout" element={<LayoutPage />} />
        <Route path="motion" element={<MotionPage />} />
        <Route path="navigation" element={<NavigationPage />} />
        <Route path="breadcrumbs" element={<BreadcrumbsPage />} />
        <Route path="tables" element={<TablesPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/lab" replace />} />
    </Routes>
  )
}
