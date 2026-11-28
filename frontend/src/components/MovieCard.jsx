import { Link } from 'react-router-dom'
import { accentFor, initialsFor } from './tile.js'

export default function MovieCard({ movie }) {
  const rated = movie.count_rating > 0

  return (
    <Link to={`/movies/${movie.id}`} className="movie-card">
      <div className="movie-tile" style={{ '--accent': accentFor(movie.title) }}>
        {movie.poster_url ? (
          <img src={movie.poster_url} alt="" loading="lazy" />
        ) : (
          <span className="movie-initials">{initialsFor(movie.title)}</span>
        )}
      </div>
      <div className="movie-body">
        <h2 className="movie-title">{movie.title}</h2>
        <p className="movie-platform">{movie.platform}</p>
        <p className="movie-storyline">{movie.storyline}</p>
        <p className="movie-rating">
          {rated ? (
            <>
              <span className="rating-value">{movie.avg_rating.toFixed(1)}</span>
              <span className="rating-meta">
                {' '}
                / 5 · {movie.count_rating} rating{movie.count_rating === 1 ? '' : 's'}
              </span>
            </>
          ) : (
            <span className="rating-meta">No ratings yet</span>
          )}
        </p>
      </div>
    </Link>
  )
}
