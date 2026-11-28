import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { ApiError, describeErrorBody } from '../api/client.js'
import {
  getMe,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from '../api/endpoints.js'
import { clearSession, readSession, readToken, saveSession } from '../auth/session.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readSession())
  // True while an existing token is being re-validated against /account/me/.
  const [checking, setChecking] = useState(() => Boolean(readToken()))

  useEffect(() => {
    // No /me call without a token; a revoked token is dropped silently.
    if (!readToken()) {
      setChecking(false)
      return undefined
    }
    let cancelled = false
    getMe()
      .then((me) => {
        if (cancelled) return
        const next = { ...readSession(), ...me }
        saveSession(next)
        setSession(next)
      })
      .catch(() => {
        if (cancelled) return
        clearSession()
        setSession(null)
      })
      .finally(() => {
        if (!cancelled) setChecking(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => setSession(null)
    window.addEventListener('watchspect:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('watchspect:unauthorized', handleUnauthorized)
  }, [])

  const login = useCallback(async (username, password) => {
    const { token } = await loginRequest(username, password)
    saveSession({ token, username })
    // The login response carries only the token, so fetch the rest before
    // marking the session ready.
    const me = await getMe()
    const next = { token, ...me }
    saveSession(next)
    setSession(next)
    return next
  }, [])

  const register = useCallback(async (form) => {
    const body = await registerRequest(form)
    // 201 does not mean success here: the backend returns validation errors
    // with the same status. A token is the only success signal.
    if (!body?.token) {
      throw new ApiError(describeErrorBody(body), 400, body)
    }
    saveSession({ token: body.token, username: body.username })
    const me = await getMe()
    const next = { token: body.token, ...me }
    saveSession(next)
    setSession(next)
    return next
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      // The token may already be gone; clearing locally is what matters.
    }
    clearSession()
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({
      session,
      checking,
      isAuthenticated: Boolean(session?.token),
      isStaff: Boolean(session?.is_staff),
      username: session?.username ?? null,
      login,
      register,
      logout,
    }),
    [session, checking, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
