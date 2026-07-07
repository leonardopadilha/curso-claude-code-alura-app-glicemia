import { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { ProfilePicker } from './pages/ProfilePicker'
import { Dashboard } from './pages/Dashboard'
import { GlucoseForm } from './pages/GlucoseForm'
import { RecordForm } from './pages/RecordForm'
import { History } from './pages/History'
import { Settings } from './pages/Settings'
import { ReferenceRanges } from './pages/settings/ReferenceRanges'
import { Reminders } from './pages/settings/Reminders'
import { Pin } from './pages/settings/Pin'
import { Privacy } from './pages/settings/Privacy'

// Recharts e jsPDF/jspdf-autotable são as maiores dependências do app.
// Carregar sob demanda mantém o carregamento inicial leve, especialmente no celular.
const Charts = lazy(() => import('./pages/Charts').then((m) => ({ default: m.Charts })))
const Report = lazy(() => import('./pages/Report').then((m) => ({ default: m.Report })))

function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<ProfilePicker />} />
        <Route path="/perfil/:profileId" element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="nova-glicemia" element={<GlucoseForm />} />
          <Route path="glicemia/:readingId/editar" element={<GlucoseForm />} />
          <Route path="registro/:type/novo" element={<RecordForm />} />
          <Route path="registro/:type/:entryId/editar" element={<RecordForm />} />
          <Route path="historico" element={<History />} />
          <Route path="graficos" element={<Charts />} />
          <Route path="relatorio" element={<Report />} />
          <Route path="configuracoes" element={<Settings />} />
          <Route path="configuracoes/faixas" element={<ReferenceRanges />} />
          <Route path="configuracoes/lembretes" element={<Reminders />} />
          <Route path="configuracoes/pin" element={<Pin />} />
          <Route path="configuracoes/privacidade" element={<Privacy />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
