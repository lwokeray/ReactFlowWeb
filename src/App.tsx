import { HashRouter, Route, Routes } from 'react-router-dom'
import { DiagramListPage } from '@/pages/DiagramListPage'
import { DiagramEditorPage } from '@/pages/DiagramEditorPage'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/diagrams/:id" element={<DiagramEditorPage />} />
        <Route path="/" element={<DiagramListPage />} />
      </Routes>
    </HashRouter>
  )
}

export default App
