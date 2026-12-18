import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

export function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/giris')
  }

  return (
    <div className="app">
      <header className="topbar">
        <NavLink to="/" className="brand">
          Medya Günlüğü
        </NavLink>
        {user && (
          <nav className="nav">
            <NavLink to="/" end>
              Günlüğüm
            </NavLink>
            <NavLink to="/ara">Ara</NavLink>
            <NavLink to="/istatistik">İstatistik</NavLink>
            <button type="button" className="link-button" onClick={handleLogout}>
              Çıkış
            </button>
          </nav>
        )}
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}