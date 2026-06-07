import logo from '../assets/logo.png'

export default function Navbar({ apiStatus, userCount, isDarkMode, onToggleDarkMode }) {
  const statusLabel =
    apiStatus === 'online'
      ? 'API connected'
      : apiStatus === 'offline'
        ? 'API offline'
        : 'Checking API…'

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__brand">
          <img src={logo} alt="" className="navbar__logo" width={44} height={44} />
          <div>
            <h1>User Management</h1>
            <p>Enterprise directory · React · Flask · SQLite</p>
          </div>
        </div>

        <div className="navbar__meta">
          <span className="navbar__users">{userCount} profiles</span>
          <span className={`status-pill status-pill--${apiStatus}`}>
            <span className="status-pill__dot" />
            {statusLabel}
          </span>
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleDarkMode}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </header>
  )
}
