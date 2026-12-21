import { NavLink } from 'react-router'

// Driven by an array so issue #19 can filter items by user role.
const NAV_ITEMS = [
  { label: 'Dashboard', to: '/' },
  { label: 'Tasks', to: '/tasks' },
  { label: 'Events', to: '/events' },
  { label: 'Finance', to: '/finance' },
  { label: 'Admin', to: '/admin' },
  { label: 'Profile', to: '/profile' },
]

export default function Sidebar({ isOpen, onClose }) {
  return (
    <aside
      id="app-sidebar"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-neutral-divider bg-neutral-surface transition-[transform,visibility] duration-200 md:visible md:static md:translate-x-0 ${
        isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
      }`}
    >
      <div className="flex h-14 items-center justify-between border-b border-neutral-divider px-4 md:hidden">
        <span className="type-section-heading text-neutral-text">Menu</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded-md p-2 text-neutral-text hover:bg-neutral-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `type-small-label block rounded-md px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus ${
                isActive
                  ? 'bg-primary-action text-primary-on-action'
                  : 'text-neutral-muted hover:bg-neutral-subtle hover:text-neutral-text'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
