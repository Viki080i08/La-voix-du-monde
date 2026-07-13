import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { DashboardPage } from '@/pages/DashboardPage'
import { ImportPage } from '@/pages/ImportPage'
import { ProcessingPage } from '@/pages/ProcessingPage'
import { ClipsPage } from '@/pages/ClipsPage'
import { EditorPage } from '@/pages/EditorPage'
import { useAppStore } from '@/stores/app-store'

function ProjectClipsRoute() {
  const { projectId } = useParams<{ projectId: string }>()
  return <ClipsPage projectId={projectId!} />
}

function AppRoutes() {
  const init = useAppStore((s) => s.init)

  useEffect(() => {
    init()
  }, [init])

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="import" element={<ImportPage />} />
        <Route path="processing/:projectId" element={<ProcessingPage />} />
        <Route path="project/:projectId" element={<ProjectClipsRoute />} />
        <Route path="project/:projectId/clip/:clipId" element={<EditorPage />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
