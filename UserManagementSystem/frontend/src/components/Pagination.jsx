import './Pagination.css'

export default function Pagination({ current, total, onPageChange }) {
  if (total <= 1) return null

  const pages = []
  const maxVisible = 5
  const halfVisible = Math.floor(maxVisible / 2)

  let start = Math.max(1, current - halfVisible)
  let end = Math.min(total, start + maxVisible - 1)

  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1)
  }

  if (start > 1) pages.push(1)
  if (start > 2) pages.push('...')

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  if (end < total - 1) pages.push('...')
  if (end < total) pages.push(total)

  return (
    <div className="pagination">
      <button
        className="pagination-btn"
        onClick={() => onPageChange(current - 1)}
        disabled={current === 1}
      >
        ← Previous
      </button>

      <div className="pagination-numbers">
        {pages.map((page, idx) =>
          page === '...' ? (
            <span key={`ellipsis-${idx}`} className="pagination-ellipsis">
              ...
            </span>
          ) : (
            <button
              key={page}
              className={`pagination-number ${current === page ? 'active' : ''}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          )
        )}
      </div>

      <button
        className="pagination-btn"
        onClick={() => onPageChange(current + 1)}
        disabled={current === total}
      >
        Next →
      </button>
    </div>
  )
}
