import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const EMPTY_FORM = { username: '', email: '', password: '', password2: '' }

export default function RegisterPage() {
  const { register, isAuthenticated, username } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)

    if (form.password !== form.password2) {
      setError('Passwords do not match.')
      return
    }

    setBusy(true)
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        password2: form.password2,
      })
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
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
      <h1>Sign up</h1>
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
          <span className="field-label">Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            autoComplete="email"
            required
          />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            autoComplete="new-password"
            required
          />
        </label>
        <label className="field">
          <span className="field-label">Confirm password</span>
          <input
            type="password"
            value={form.password2}
            onChange={(event) => setForm({ ...form, password2: event.target.value })}
            autoComplete="new-password"
            required
          />
        </label>
        <button type="submit" className="button button-primary" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="panel-hint">
        Already have an account? <Link to="/login" state={location.state}>Log in</Link>
      </p>
    </div>
  )
}
