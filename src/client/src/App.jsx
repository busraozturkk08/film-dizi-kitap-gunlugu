import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout.jsx'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { RegisterPage } from './pages/RegisterPage.jsx'
import { JournalPage } from './pages/JournalPage.jsx'
import { SearchPage } from './pages/SearchPage.jsx'
import { StatsPage } from './pages/StatsPage.jsx'
import { NotFoundPage } from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/giris" element={<LoginPage />} />
        <Route path="/kayit" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<JournalPage />} />
          <Route path="/ara" element={<SearchPage />} />
          <Route path="/istatistik" element={<StatsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}