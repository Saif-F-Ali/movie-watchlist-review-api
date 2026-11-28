import { apiFetch } from './client.js'

// DRF's PageNumberPagination with a custom page_query_param: the page is `p`,
// and the page size is fixed server-side at 8 (CustomPaginationPNP.page_size).
export const PAGE_SIZE = 8

// `search` is DRF SearchFilter's query param (title, platform name).
// `minRating` is the numeric filter: '' (any), '3', '4' or '5', meaning
// avg_rating >= that value.
export function getMovies(page, { search = '', minRating = '' } = {}, signal) {
  const params = new URLSearchParams({ p: String(page) })
  if (search) params.set('search', search)
  if (minRating) params.set('min_rating', minRating)
  return apiFetch(`/watch/?${params.toString()}`, { signal })
}

export function getMovie(id, signal) {
  return apiFetch(`/watch/${id}/`, { signal })
}

// Anonymous reads are allowed (ReviewList is IsAuthenticatedOrReadOnly).
// `ordering` is DRF OrderingFilter: '-created' (default), 'created', '-rating' or 'rating'.
export function getReviews(movieId, ordering = '-created', signal) {
  const params = new URLSearchParams()
  if (ordering) params.set('ordering', ordering)
  const query = params.toString()
  return apiFetch(`/watch/${movieId}/revs/${query ? `?${query}` : ''}`, { signal })
}

// The movie and the reviewer come from the URL and the token, so the body only
// carries the rating and the optional description.
export function createReview(movieId, { rating, description }) {
  return apiFetch(`/watch/${movieId}/revs/create/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating, description }),
  })
}

export function updateReview(reviewId, { rating, description, active = true }) {
  return apiFetch(`/watch/revs/${reviewId}/`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating, description, active }),
  })
}

export function deleteReview(reviewId) {
  return apiFetch(`/watch/revs/${reviewId}/`, { method: 'DELETE' })
}

// Reviews written by one user, newest first. Sign-in required (ReviewPerUser).
export function getUserReviews(username, signal) {
  return apiFetch(`/watch/user-revs/?username=${encodeURIComponent(username)}`, { signal })
}

export function login(username, password) {
  return apiFetch('/account/login/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
}

// Registration answers 201 even when it rejected the data, so callers must
// check for a token rather than trusting the status code.
export function register({ username, email, password, password2 }) {
  return apiFetch('/account/register/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password, password2 }),
  })
}

export function logout() {
  return apiFetch('/account/logout/', { method: 'POST' })
}

export function getMe() {
  return apiFetch('/account/me/')
}

export function totalPages(count) {
  return Math.max(1, Math.ceil(count / PAGE_SIZE))
}
