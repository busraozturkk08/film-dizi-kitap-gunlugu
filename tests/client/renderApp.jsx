import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../../src/client/src/auth/AuthProvider.jsx'
import App from '../../src/client/src/App.jsx'

// loggedIn: true ise sahte bir token koyar, /api/auth/me cevabıyla oturum açılır
export function renderApp(route = '/', { loggedIn = false } = {}) {
  if (loggedIn) localStorage.setItem('medya-gunlugu-token', 'test-token')
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
}