import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import Loading from '../components/Loading.jsx'

// Dashboard placeholder. Keeps the starter /api/health check until #39 is built.
export default function HomePage() {
  const [status, setStatus] = useState('loading')
  const [apiStatus, setApiStatus] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/health', { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        setApiStatus(data.status)
        setStatus('ready')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error')
      })
    return () => controller.abort()
  }, [attempt])

  function handleRetry() {
    setStatus('loading')
    setAttempt((count) => count + 1)
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-page-heading font-bold text-neutral-text">Dashboard</h1>
        <p className="text-body text-neutral-muted">Welcome to the GDG Chapter Portal.</p>
      </div>

      <div className="portal-card">
        {status === 'loading' && <Loading label="Checking API status..." compact />}
        {status === 'error' && (
          <ErrorState
            title="Could not reach the API"
            message="Make sure the backend server is running, then try again."
            onRetry={handleRetry}
            compact
          />
        )}
        {status === 'ready' && (
          <EmptyState
            title="No dashboard widgets yet"
            description={`API status: ${apiStatus}. Tasks, deadlines, and upcoming events will appear here once the dashboard (#39) is built.`}
            action={
              <Link to="/profile" className="btn-secondary text-control-label">
                View your profile
              </Link>
            }
            compact
          />
        )}
      </div>
    </section>
  )
}
