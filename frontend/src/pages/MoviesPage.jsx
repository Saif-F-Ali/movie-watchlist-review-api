import { useEffect, useState } from 'react'
import { getMovies, PAGE_SIZE } from '../api/endpoints.js'
import MovieCard from '../components/MovieCard.jsx'
import Pagination from '../components/Pagination.jsx'

const RATING_OPTIONS = [
  { value: '', label: 'Any rating' },
  { value: '3', label: '3+ stars' },
  { value: '4', label: '4+ stars' },
  { value: '5', label: '5 stars' },
]

export default function MoviesPage() {
  const [page, setPage] = useState(1)
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const [minRating, setMinRating] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  // Typing waits a beat before querying, and a new query always starts at page 1.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(input.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [input])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    getMovies(page, { search, minRating }, controller.signal)
      .then((payload) => {
        if (controller.signal.aborted) return
        setData(payload)
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.message)
        setLoading(false)
      })

    return () => controller.abort()
  }, [page, search, minRating])

  const movies = data?.results ?? []
  const count = data?.count ?? 0
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE))
  const filtering = Boolean(search || minRating)
  const filterLabel = [
    search ? `“${search}”` : null,
    minRating ? `${minRating}+ stars` : null,
  ]
    .filter(Boolean)
    .join(' and ')

  function clearFilters() {
    setInput('')
    setSearch('')
    setMinRating('')
    setPage(1)
  }

  return (
    <section>
      <form className="movie-toolbar" role="search" onSubmit={(event) => event.preventDefault()}>
        <label className="search-field">
          <span className="visually-hidden">Search movies</span>
          <input
            type="search"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Search by title or platform"
            aria-label="Search movies"
          />
        </label>
        <label className="rating-field">
          <span className="visually-hidden">Minimum rating</span>
          <select
            value={minRating}
            onChange={(event) => {
              setMinRating(event.target.value)
              setPage(1)
            }}
            aria-label="Minimum rating"
          >
            {RATING_OPTIONS.map((option) => (
              <option key={option.value || 'any'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {filtering && (
          <button type="button" className="button button-small" onClick={clearFilters}>
            Clear
          </button>
        )}
      </form>

      {loading && <p className="status">Loading movies…</p>}

      {error && (
        <div className="status status-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && movies.length === 0 && (
        <p className="status">
          {filtering
            ? `No movies match ${filterLabel}.`
            : 'No movies yet — add one from the Django admin at /dashboard/.'}
        </p>
      )}

      {!error && movies.length > 0 && (
        <>
          <div className="movie-grid">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
          <Pagination
            page={page}
            pages={pages}
            count={count}
            onChange={setPage}
            disabled={loading}
          />
        </>
      )}
    </section>
  )
}
