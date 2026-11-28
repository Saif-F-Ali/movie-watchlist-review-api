import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getUserReviews } from '../api/endpoints.js'
import { useAuth } from '../context/AuthContext.jsx'

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function ReviewerPage() {
  const { username } = useParams()
  const { isAuthenticated, checking } = useAuth()
  const location = useLocation()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (checking || !isAuthenticated) {
      setLoading(false)
      return undefined
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    getUserReviews(username, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setReviews(Array.isArray(data) ? data : data?.results ?? [])
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.message)
        setLoading(false)
      })

    return () => controller.abort()
  }, [username, isAuthenticated, checking])

  const average = reviews.length
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(2)
    : null

  return (
    <section>
      <Link className="back-link" to="/">← All movies</Link>

      <header className="reviewer-header">
        <h1 className="reviewer-title">{username}</h1>
        {!checking && isAuthenticated && reviews.length > 0 && (
          <p className="reviewer-summary">
            {reviews.length} review{reviews.length === 1 ? '' : 's'} · average{' '}
            <span className="rating-value">{average}</span> / 5
          </p>
        )}
      </header>

      {checking && <p className="status">Loading…</p>}

      {!checking && !isAuthenticated && (
        <div className="status">
          <p>Log in to see every review {username} has written.</p>
          <Link className="button button-primary" to="/login" state={{ from: location.pathname }}>
            Log in
          </Link>
        </div>
      )}

      {!checking && isAuthenticated && loading && <p className="status">Loading reviews…</p>}

      {!checking && isAuthenticated && error && (
        <div className="status status-error" role="alert">{error}</div>
      )}

      {!checking && isAuthenticated && !loading && !error && reviews.length === 0 && (
        <p className="status">{username} has not reviewed anything yet.</p>
      )}

      {!checking && isAuthenticated && !loading && !error && reviews.length > 0 && (
        <ul className="review-list">
          {reviews.map((review) => (
            <li key={review.id} className="review">
              <div className="review-head">
                <Link className="review-movie" to={`/movies/${review.watchlist}`}>
                  {review.watchlist_title ?? `Movie #${review.watchlist}`}
                </Link>
                <span className="review-date">{formatDate(review.update)}</span>
              </div>
              <p className="review-stars" aria-label={`${review.rating} out of 5`}>
                {'★'.repeat(review.rating)}
                <span className="review-stars-off">{'★'.repeat(5 - review.rating)}</span>
              </p>
              {review.description && <p className="review-text">{review.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
