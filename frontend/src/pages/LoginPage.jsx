import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function LoginPage() {
  const { login, isAuthenticated, username } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const session = await login(form.username.trim(), form.password)
      navigate(from, { replace: true, state: { username: session.username } })
    } catch (err) {
      setError(err.status === 401 ? 'Wrong username or password.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  if (isAuthenticated) {
    return (
      <div className="panel">
        <p>You are already signed in as <strong>{username}</strong>.</p>
        <Link className="button button-primary" to="/">Browse movies</Link>
      </div>
    )
  }

  return (
    <div className="panel">
      <h1>Log in</h1>
      <p className="panel-hint">An account is only needed to post reviews.</p>
      {error && <div className="status status-error" role="alert">{error}</div>}
      <form onSubmit={handleSubmit} className="stack-form">
        <label className="field">
          <span className="field-label">Username</span>
          <input
            value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            autoComplete="username"
            required
          />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            autoComplete="current-password"
            required
          />
        </label>
        <button type="submit" className="button button-primary" disabled={busy}>
          {busy ? 'Signing in…' : 'Log in'}
        </button>
      </form>
      <p className="panel-hint">
        No account yet? <Link to="/register" state={location.state}>Sign up</Link>
      </p>
    </div>
  )
}
