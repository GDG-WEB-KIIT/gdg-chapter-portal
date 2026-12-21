import { Link } from 'react-router'

function Icon({ d, className = 'h-4 w-4' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  )
}

export default function Navbar({ isSidebarOpen, onToggleSidebar, theme, onToggleTheme }) {
  const isDark = theme === 'dark'

  return (
    <header className="flex h-14 items-center justify-between border-b border-neutral-divider bg-neutral-surface px-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isSidebarOpen}
          aria-controls="app-sidebar"
          className="rounded-md p-2 text-neutral-text hover:bg-neutral-subtle md:hidden"
        >
          <Icon d="M4 6h16M4 12h16M4 18h16" className="h-5 w-5" />
        </button>
        <Link to="/" className="text-section-heading font-semibold rounded-sm text-neutral-text">
          GDG Chapter Portal
        </Link>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-pressed={isDark}
          className="text-small-label font-semibold flex items-center gap-1.5 rounded-md border border-neutral-divider bg-neutral-surface px-2.5 py-1.5 text-neutral-text hover:bg-neutral-subtle"
        >
          <Icon
            d={
              isDark
                ? 'M12 3v2m0 14v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41M16 12a4 4 0 11-8 0 4 4 0 018 0z'
                : 'M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z'
            }
          />
          <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
        </button>
        <Link
          to="/profile"
          className="text-small-label font-semibold rounded-md px-3 py-1.5 text-neutral-muted hover:bg-neutral-subtle hover:text-neutral-text"
        >
          Profile
        </Link>
      </div>
    </header>
  )
}
