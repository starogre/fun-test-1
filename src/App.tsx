import { Navigate, Route, Routes } from 'react-router-dom'
import { LabIndex } from './pages/lab/LabIndex'
import { LabLayout } from './pages/lab/LabLayout'

export function App() {
  return (
    <Routes>
      <Route path="/lab" element={<LabLayout />}>
        <Route index element={<LabIndex />} />
      </Route>
      <Route path="*" element={<Navigate to="/lab" replace />} />
    </Routes>
  )
}
