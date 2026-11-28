// Fallback art for movies without a poster_url: a stable colour from the title
// plus its initials.
const ACCENTS = ['#e4572e', '#7b2ff7', '#2e86ab', '#1b998b', '#c1121f', '#f2a541', '#4361ee']

export function accentFor(title = '') {
  let hash = 0
  for (let i = 0; i < title.length; i += 1) {
    hash = (hash * 31 + title.charCodeAt(i)) % 100000
  }
  return ACCENTS[hash % ACCENTS.length]
}

export function initialsFor(title = '') {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

export function ratingLabel(movie) {
  if (!movie || !movie.count_rating) return 'No ratings yet'
  return `${movie.avg_rating.toFixed(1)} / 5 · ${movie.count_rating} rating${movie.count_rating === 1 ? '' : 's'}`
}
