import { lazy, Suspense, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import Home from './pages/Home.jsx'
import WordFactory from './games/word-factory/index.jsx'
import RuletaDePalabras from './games/ruleta-de-palabras/index.jsx'
import EnglishExam from './games/english-exam/index.jsx'
import CoheteDeCuentas from './games/cohete-de-cuentas/index.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import NameModal from './components/NameModal.jsx'
import AccountNotices from './components/AccountNotices.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import PrivacyPage from './pages/PrivacyPage.jsx'
import { GameProvider } from './context/GameContext.jsx'
import { useAuth } from './hooks/useAuth'

const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))
const MyProgressPage = lazy(() => import('./pages/MyProgressPage.jsx'))
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard.jsx'))
const StudentReportPage = lazy(() => import('./pages/StudentReportPage.jsx'))
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'))
const NO_NAME_PROMPT = ['/ingresar', '/restablecer-clave', '/privacidad']

export default function App() {
  const { loading, user } = useAuth()
  const location = useLocation()
  const [nameModalOpen, setNameModalOpen] = useState(() => {
    return !localStorage.getItem('userName')
  })
  // Registered users already have a name; account pages have their own forms.
  const showNameModal = nameModalOpen && !loading && !user && !NO_NAME_PROMPT.includes(location.pathname)

  return (
    <GameProvider>
      <div className="flex flex-col min-h-screen">
        <Header onChangeUserName={() => setNameModalOpen(true)} />
        <AccountNotices />
        <NameModal isOpen={showNameModal} onClose={() => setNameModalOpen(false)} />
        <main className="flex-grow">
          <Suspense fallback={<p className="text-center text-gray-500 font-nunito py-16">Cargando…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/word-factory" element={<WordFactory />} />
            <Route path="/ruleta-de-palabras" element={<RuletaDePalabras />} />
            <Route path="/english-exam" element={<EnglishExam />} />
            <Route path="/cohete-de-cuentas" element={<CoheteDeCuentas />} />
            <Route path="/ingresar" element={<LoginPage />} />
            <Route path="/restablecer-clave" element={<ResetPasswordPage />} />
            <Route path="/privacidad" element={<PrivacyPage />} />
            <Route path="/perfil" element={<RequireAuth><ProfilePage /></RequireAuth>} />
            <Route path="/mi-progreso" element={<RequireAuth><MyProgressPage /></RequireAuth>} />
            <Route
              path="/docente"
              element={<RequireAuth roles={['teacher', 'admin']}><TeacherDashboard /></RequireAuth>}
            />
            <Route
              path="/alumno/:studentId"
              element={<RequireAuth roles={['teacher', 'admin']}><StudentReportPage /></RequireAuth>}
            />
            <Route path="/admin" element={<RequireAuth roles={['admin']}><AdminPage /></RequireAuth>} />
          </Routes>
          </Suspense>
        </main>
        <Footer />
        <Analytics />
      </div>
    </GameProvider>
  )
}
