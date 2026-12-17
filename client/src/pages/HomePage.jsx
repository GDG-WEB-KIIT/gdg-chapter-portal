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
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p className="text-gray-600">
        Welcome to the GDG Chapter Portal. Dashboard widgets will be added in upcoming issues.
      </p>
      <p className="text-sm text-gray-500">
        API status: <span className="font-mono">{apiStatus}</span>
      </p>
    </section>
  )
}
