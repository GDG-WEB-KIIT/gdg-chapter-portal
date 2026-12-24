import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-canvas p-6 text-center text-neutral-text">
      <p className="text-small-label font-semibold text-neutral-muted">404</p>
      <h1 className="text-page-heading font-bold text-neutral-text">Page not found</h1>
      <p className="text-body text-neutral-muted">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="text-small-label font-semibold rounded-md bg-primary-action px-4 py-2 text-primary-on-action hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
      >
        Back to Dashboard
      </Link>
    </main>
  )
}
