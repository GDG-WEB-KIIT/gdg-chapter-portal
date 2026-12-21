import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import Navbar from './Navbar.jsx'
import Sidebar from './Sidebar.jsx'

export default function Layout({ theme, onToggleTheme }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  useEffect(() => {
    if (!isSidebarOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsSidebarOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSidebarOpen])

  return (
    <div className="flex min-h-screen flex-col bg-neutral-canvas text-neutral-text">
      <Navbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <div className="relative flex flex-1">
        {isSidebarOpen && (
          <div
            aria-hidden="true"
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-neutral-scrim/60 md:hidden"
          />
        )}

        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
