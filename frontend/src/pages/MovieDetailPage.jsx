import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getMovie, getReviews } from '../api/endpoints.js'
import { accentFor, initialsFor, ratingLabel } from '../components/tile.js'
import ReviewSection from '../components/ReviewSection.jsx'

export default function MovieDetailPage() {
  const { id } = useParams()
  const [movie, setMovie] = useState(null)
  const [reviews, setReviews] = useState([])
  // ReviewList applies DRF OrderingFilter: newest first, or highest rated.
  const [sort, setSort] = useState('newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notFound, setNotFound] = useState(false)

  const ordering = sort === 'rating' ? '-rating' : '-created'

  const load = useCallback(
    async (signal) => {
      const [movieData, reviewData] = await Promise.all([
        getMovie(id, signal),
        getReviews(id, ordering, signal),
      ])
      setMovie(movieData)
      setReviews(reviewData)
    },
    [id, ordering],
  )

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    setNotFound(false)

    load(controller.signal)
      .catch((err) => {
        if (err.name === 'AbortError') return
        if (err.status === 404) setNotFound(true)
        else setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [load])

  // Used after a review is created, edited or deleted: the movie's avg_rating
  // and count_rating are recomputed server-side, so both need refetching.
  const reload = useCallback(async () => {
    try {
      await load()
    } catch (err) {
      setError(err.message)
    }
  }, [load])

  if (loading) return <p className="status">Loading movie…</p>

  if (notFound) {
    return (
      <div className="status">
        <p>That movie does not exist.</p>
        <Link className="button" to="/">Back to all movies</Link>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <div className="status status-error" role="alert">{error}</div>
        <Link className="button" to="/">Back to all movies</Link>
      </div>
    )
  }

  return (
    <article>
      <Link className="back-link" to="/">← All movies</Link>

      <header className="detail-header">
        <div className="detail-tile" style={{ '--accent': accentFor(movie.title) }}>
          {movie.poster_url ? (
            <img src={movie.poster_url} alt="" />
          ) : (
            <span className="movie-initials">{initialsFor(movie.title)}</span>
          )}
        </div>
        <div className="detail-meta">
          <p className="movie-platform">{movie.platform}</p>
          <h1 className="detail-title">{movie.title}</h1>
          <p className="detail-rating">{ratingLabel(movie)}</p>
          <p className="detail-storyline">{movie.storyline}</p>
          {movie.warning && <p className="detail-warning">{movie.warning}</p>}
          <p className="detail-created">Added {new Date(movie.created).toLocaleDateString()}</p>
        </div>
      </header>

      <ReviewSection
        movieId={movie.id}
        reviews={reviews}
        reload={reload}
        sort={sort}
        onSortChange={setSort}
      />
    </article>
  )
}
