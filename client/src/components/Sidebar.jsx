import { NavLink } from 'react-router'

const NAV_ITEMS = [
  ['Dashboard', '/'],
  ['Tasks', '/tasks'],
  ['Events', '/events'],
  ['Finance', '/finance'],
  ['Admin', '/admin'],
  ['Profile', '/profile'],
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
        <span className="text-section-heading font-semibold text-neutral-text">Menu</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded-md px-2 py-1 text-xl leading-none text-neutral-text hover:bg-neutral-subtle"
        >
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <nav aria-label="Main navigation" className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map(([label, to]) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `text-small-label font-semibold block rounded-md px-3 py-2 ${
                isActive
                  ? 'bg-primary-action text-primary-on-action'
                  : 'text-neutral-muted hover:bg-neutral-subtle hover:text-neutral-text'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
