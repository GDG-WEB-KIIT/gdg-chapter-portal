import { useEffect, useState } from 'react'

// Dashboard placeholder. Keeps the starter /api/health check until the real dashboard is built.
export default function HomePage() {
  const [apiStatus, setApiStatus] = useState('checking...')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setApiStatus(data.status))
      .catch(() => setApiStatus('unreachable (is the server running?)'))
  }, [])

  return (
    <section className="space-y-2">
      <h1 className="text-page-heading font-bold text-neutral-text">Dashboard</h1>
      <p className="text-body text-neutral-muted">
        Welcome to the GDG Chapter Portal. Dashboard widgets will be added in upcoming issues.
      </p>
      <p className="text-metadata text-neutral-muted">
        API status: <span className="font-mono text-neutral-text">{apiStatus}</span>
      </p>
    </section>
  )
}
