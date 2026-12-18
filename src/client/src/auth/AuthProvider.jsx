import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext.js'
import { api, getToken, setToken, setUnauthorizedHandler } from '../api/client.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(getToken()))

  const clearSession = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(clearSession)
  }, [clearSession])

  useEffect(() => {
    if (!getToken()) return
    api
      .me()
      .then((data) => setUser(data?.user ?? data))
      .catch(() => clearSession())
      .finally(() => setLoading(false))
  }, [clearSession])

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password })
    setToken(data.token)
    setUser(data.user)
  }, [])

  const register = useCallback(async (name, email, password) => {
    const data = await api.register({ name, email, password })
    if (data?.token) {
      setToken(data.token)
      setUser(data.user)
      return true
    }
    return false
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // sunucu cevap vermese de yerel oturumu kapat
    }
    clearSession()
  }, [clearSession])

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}