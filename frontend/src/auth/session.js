// Session = {token, username, email, is_staff} persisted in localStorage.
// Kept in its own module so both the fetch client and the auth context can read
// it without importing each other.
const KEY = 'watchspect.session'

export function readSession() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function readToken() {
  return readSession()?.token ?? null
}

export function saveSession(session) {
  localStorage.setItem(KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(KEY)
}
