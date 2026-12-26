import { Link } from 'react-router'

export default function Navbar({ isSidebarOpen, onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-neutral-divider bg-neutral-surface px-4">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isSidebarOpen}
          aria-controls="app-sidebar"
          className="shrink-0 rounded-md p-2 text-neutral-text hover:bg-neutral-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus md:hidden"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d={isSidebarOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
            />
          </svg>
        </button>
        <Link
          to="/"
          className="text-section-heading font-semibold truncate rounded-sm text-neutral-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        >
          GDG Chapter Portal
        </Link>
      </div>
      <Link
        to="/profile"
        className="text-small-label font-semibold shrink-0 rounded-md px-3 py-1.5 text-neutral-muted hover:bg-neutral-subtle hover:text-neutral-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
      >
        Profile
      </Link>
    </header>
  )
}
