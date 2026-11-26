import { Navigate, Route, Routes } from 'react-router-dom'
import { AlertDetailScreen, AlertsScreen, AssetsScreen, BillingScreen, OverviewScreen, Prototype } from './app/Prototype'
import { ReelPage } from './reel/Reel'
import { BreadcrumbsPage } from './pages/lab/Breadcrumbs'
import { DashboardPage } from './pages/lab/Dashboard'
import { LabIndex } from './pages/lab/LabIndex'
import { LabLayout } from './pages/lab/LabLayout'
import { LayoutPage } from './pages/lab/Layout'
import { MotionPage } from './pages/lab/Motion'
import { NavigationPage } from './pages/lab/Navigation'
import { TablesPage } from './pages/lab/Tables'
import { TypographyPage } from './pages/lab/Typography'

export function App() {
  return (
    <Routes>
      <Route element={<Prototype />}>
        <Route index element={<OverviewScreen />} />
        <Route path="alerts" element={<AlertsScreen />} />
        <Route path="alerts/:id" element={<AlertDetailScreen />} />
        <Route path="assets" element={<AssetsScreen />} />
        <Route path="billing" element={<BillingScreen />} />
      </Route>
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
      <Route path="/reel" element={<ReelPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
