export default function Pagination({ page, pages, count, onChange, disabled }) {
  return (
    <nav className="pagination" aria-label="Movie pages">
      <button type="button" onClick={() => onChange(page - 1)} disabled={disabled || page <= 1}>
        Previous
      </button>
      <span className="pagination-status">
        Page {page} of {pages} · {count} movie{count === 1 ? '' : 's'}
      </span>
      <button type="button" onClick={() => onChange(page + 1)} disabled={disabled || page >= pages}>
        Next
      </button>
    </nav>
  )
}
