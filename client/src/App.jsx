import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

const THEME_KEY = 'gdg-portal-theme'

function Placeholder({ title }) {
  return (
    <section className="space-y-2">
      <h1 className="text-page-heading font-bold text-neutral-text">{title}</h1>
      <p className="text-body text-neutral-muted">
        {title} page will be implemented in a later issue.
      </p>
    </section>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() =>
    typeof localStorage !== 'undefined' && localStorage.getItem(THEME_KEY) === 'dark'
      ? 'dark'
      : 'light',
  )
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  return (
    <Routes>
      <Route element={<Layout theme={theme} onToggleTheme={toggleTheme} />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/tasks" element={<Placeholder title="Tasks" />} />
        <Route path="/events" element={<Placeholder title="Events" />} />
        <Route path="/finance" element={<Placeholder title="Finance" />} />
        <Route path="/admin" element={<Placeholder title="Admin" />} />
        <Route path="/profile" element={<Placeholder title="Profile" />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
