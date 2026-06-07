export default function SearchBar({ value, onChange, resultCount, totalCount }) {
  return (
    <div className="search-bar">
      <div className="search-bar__field">
        <svg className="search-bar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.35-4.35"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <input
          id="user-search"
          type="search"
          placeholder="Search by name, email, phone, or role…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Search users"
        />
      </div>
      <span className="search-bar__meta">
        {resultCount} of {totalCount} shown
      </span>
    </div>
  )
}
