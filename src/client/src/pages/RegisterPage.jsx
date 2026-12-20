import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

export function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setFieldErrors({})
    if (password.length < 8) {
      setFieldErrors({ password: 'Şifre en az 8 karakter olmalı.' })
      return
    }
    if (password !== password2) {
      setFieldErrors({ password2: 'Şifreler aynı değil.' })
      return
    }
    setBusy(true)
    try {
      const loggedIn = await register(name.trim(), email.trim(), password)
      if (loggedIn) navigate('/', { replace: true })
      else navigate('/giris', { replace: true, state: { registered: true } })
    } catch (err) {
      setError(err.status === 409 ? 'Bu e-posta ile kayıtlı bir hesap var.' : err.message)
      setFieldErrors(err.fields ?? {})
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-card">
      <h1>Kayıt ol</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Ad
          <input
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
                    {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
        </label>
        <label>
          E-posta
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </label>
        <label>
          Şifre
          <input
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </label>
        <label>
          Şifre (tekrar)
          <input
            type="password"
            autoComplete="new-password"
            required
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
          />
          {fieldErrors.password2 && <span className="field-error">{fieldErrors.password2}</span>}
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy}>
          {busy ? 'Kaydediliyor…' : 'Kayıt ol'}
        </button>
      </form>
      <p className="muted">
        Zaten hesabın var mı? <Link to="/giris">Giriş yap</Link>
      </p>
    </section>
  )
}