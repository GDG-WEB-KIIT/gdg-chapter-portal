import { NavLink } from 'react-router'

// Role-based navigation filtering will be added in issue #19.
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
      className={`fixed top-14 bottom-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-neutral-divider bg-neutral-surface transition-[transform,visibility] duration-200 md:visible md:static md:top-auto md:bottom-auto md:z-auto md:max-w-none md:shrink-0 md:translate-x-0 ${
        isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
      }`}
    >
      <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `text-small-label font-semibold block rounded-md px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus ${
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
