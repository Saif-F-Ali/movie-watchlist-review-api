import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { createReview, deleteReview, updateReview } from '../api/endpoints.js'
import { useAuth } from '../context/AuthContext.jsx'
import StarRating from './StarRating.jsx'

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function ReviewForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [rating, setRating] = useState(initial?.rating ?? 5)
  const [description, setDescription] = useState(initial?.description ?? '')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    try {
      await onSubmit({ rating, description })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <StarRating value={rating} onChange={setRating} disabled={busy} />
      <label className="field">
        <span className="field-label">Your take (optional)</span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={200}
          rows={3}
          placeholder="What worked, what didn't…"
          disabled={busy}
        />
        <span className="field-hint">{description.length}/200</span>
      </label>
      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </button>
        <button type="button" className="button" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  )
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Top rated' },
]

export default function ReviewSection({ movieId, reviews, reload, sort = 'newest', onSortChange }) {
  const { isAuthenticated, username } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState(null) // null | 'create' | 'edit'
  const [error, setError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const ownReview = isAuthenticated
    ? reviews.find((review) => review.reviewer === username)
    : null

  async function handleCreate(values) {
    setError(null)
    try {
      await createReview(movieId, values)
      setMode(null)
      await reload()
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  async function handleEdit(values) {
    setError(null)
    try {
      await updateReview(ownReview.id, values)
      setMode(null)
      await reload()
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  async function handleDelete(review) {
    if (!window.confirm('Delete your review?')) return
    setError(null)
    setDeletingId(review.id)
    try {
      await deleteReview(review.id)
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="reviews">
      <header className="reviews-header">
        <h2>Reviews</h2>
        <div className="reviews-tools">
          {reviews.length > 1 && onSortChange && (
            <div className="sort-toggle" role="group" aria-label="Sort reviews">
              {SORT_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={option.value === sort ? 'sort-button is-active' : 'sort-button'}
                  aria-pressed={option.value === sort}
                  onClick={() => onSortChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
          {!mode &&
            (isAuthenticated ? (
              ownReview ? (
                <button type="button" className="button" onClick={() => setMode('edit')}>
                  Edit your review
                </button>
              ) : (
                <button type="button" className="button button-primary" onClick={() => setMode('create')}>
                  Add review
                </button>
              )
            ) : (
              <Link className="button button-primary" to="/login" state={{ from: location.pathname }}>
                Log in to review
              </Link>
            ))}
        </div>
      </header>

      {error && (
        <div className="status status-error" role="alert">
          {error}
        </div>
      )}

      {mode === 'create' && (
        <ReviewForm initial={null} submitLabel="Post review" onSubmit={handleCreate} onCancel={() => setMode(null)} />
      )}

      {mode === 'edit' && ownReview && (
        <ReviewForm
          initial={ownReview}
          submitLabel="Update review"
          onSubmit={handleEdit}
          onCancel={() => setMode(null)}
        />
      )}

      {reviews.length === 0 ? (
        <p className="status">No reviews yet. Be the first to say something.</p>
      ) : (
        <ul className="review-list">
          {reviews.map((review) => {
            const mine = review.reviewer === username
            return (
              <li key={review.id} className={mine ? 'review review-mine' : 'review'}>
                <div className="review-head">
                  <span className="review-author">
                    <Link to={`/reviews/${encodeURIComponent(review.reviewer)}`}>{review.reviewer}</Link>
                    {mine ? ' (you)' : ''}
                  </span>
                  <span className="review-date">{formatDate(review.update)}</span>
                </div>
                <p className="review-stars" aria-label={`${review.rating} out of 5`}>
                  {'★'.repeat(review.rating)}
                  <span className="review-stars-off">{'★'.repeat(5 - review.rating)}</span>
                </p>
                {review.description && <p className="review-text">{review.description}</p>}
                {mine && (
                  <div className="review-actions">
                    <button type="button" className="button button-small" onClick={() => setMode('edit')}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="button button-small button-danger"
                      onClick={() => handleDelete(review)}
                      disabled={deletingId === review.id}
                    >
                      {deletingId === review.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
