export default function ErrorState({
  title = 'Something went wrong',
  message = "We couldn't load this data right now. Please try again.",
  onRetry,
  retryLabel = 'Try again',
  isRetrying = false,
  compact = false,
  className = '',
}) {
  const padding = compact ? 'px-3 py-6' : 'px-4 py-10'

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center gap-2 text-center ${padding} ${className}`}
    >
      <div
        aria-hidden="true"
        className="status-danger mb-1 flex h-10 w-10 items-center justify-center rounded-full"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m0 3.75h.008M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
          />
        </svg>
      </div>
      <h3 className="text-section-heading font-semibold text-neutral-text">{title}</h3>
      {message && <p className="max-w-sm text-body text-neutral-muted">{message}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="btn-secondary mt-2 cursor-pointer text-control-label"
        >
          {isRetrying ? 'Retrying...' : retryLabel}
        </button>
      )}
    </div>
  )
}
