import { Link } from 'react-router'

// TODO(#7): Apply design-system button and typography tokens once #7 is merged.
export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 p-6 text-center">
      <p className="text-sm font-semibold text-gray-500">404</p>
      <h1 className="text-2xl font-bold text-gray-900">Page not found</h1>
      <p className="text-gray-600">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100"
      >
        Back to Dashboard
      </Link>
    </main>
  )
}
