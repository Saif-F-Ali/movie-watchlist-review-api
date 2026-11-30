// Single fetch wrapper. Requests go to a relative /api path so Vite's dev proxy
// forwards them to Django; nothing needs an absolute host here.
import { clearSession, readToken } from '../auth/session.js'

// const BASE_URL = '/api'
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

// DRF error bodies are not uniform: {detail}, {field: [msgs]}, or a bare list.
export function describeErrorBody(body) {
  if (!body) return 'The request failed.'
  if (typeof body === 'string') return body
  if (Array.isArray(body)) return body.join(' ')
  if (typeof body.detail === 'string') return body.detail
  // The register endpoint reports its own errors under "error".
  if (typeof body.error === 'string') return body.error
  const parts = Object.entries(body).map(([field, value]) => {
    const text = Array.isArray(value) ? value.join(' ') : String(value)
    return `${field}: ${text}`
  })
  return parts.join(' · ') || 'The request failed.'
}

async function send(path, options, token) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) }
  if (token && !headers.Authorization) {
    headers.Authorization = `Token ${token}`
  }

  try {
    return await fetch(`${BASE_URL}${path}`, { ...options, headers })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Could not reach the server. Is the Django backend running on 127.0.0.1:8000?', 0, null)
  }
}

export async function apiFetch(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const token = readToken()
  let response = await send(path, options, token)

  // A revoked token fails even on public endpoints (TokenAuthentication rejects
  // a bad header before the permission check), so drop it and replay the read.
  if (response.status === 401 && token && path !== '/account/login/') {
    clearSession()
    window.dispatchEvent(new Event('watchspect:unauthorized'))
    if (method === 'GET' || method === 'HEAD') {
      response = await send(path, options, null)
    }
  }

  const raw = await response.text()
  let body = null
  if (raw) {
    try {
      body = JSON.parse(raw)
    } catch {
      body = raw
    }
  }

  if (!response.ok) {
    const message =
      response.status === 429
        ? 'Too many requests — slow down and try again shortly.'
        : describeErrorBody(body)
    throw new ApiError(message, response.status, body)
  }

  return body
}
