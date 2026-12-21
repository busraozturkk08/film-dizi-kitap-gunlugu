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
          <span className="brand-icon" aria-hidden="true">📔</span>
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
      <footer className="footer">
        <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
          <img src="/tmdb-logo.svg" alt="TMDB" className="tmdb-logo" />
        </a>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        <p>
          Kitap verileri{' '}
          <a href="https://openlibrary.org" target="_blank" rel="noreferrer">
            Open Library
          </a>{' '}
          kaynaklıdır.
        </p>
      </footer>
    </div>
  )
}