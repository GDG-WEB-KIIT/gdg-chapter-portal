const WIDTHS = ['w-2/3', 'w-full', 'w-5/6', 'w-3/4']

export default function Loading({
  label = 'Loading...',
  variant = 'spinner',
  lines = 3,
  compact = false,
  className = '',
}) {
  const padding = compact ? 'py-6 px-3' : 'py-10 px-4'

  if (variant === 'skeleton') {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={`space-y-3 ${padding} ${className}`}
      >
        <span className="sr-only">{label}</span>
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className={`h-4 rounded bg-neutral-subtle motion-safe:animate-pulse ${WIDTHS[index % WIDTHS.length]}`}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col items-center justify-center gap-3 text-center ${padding} ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-6 w-6 text-neutral-muted motion-safe:animate-spin"
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="2.5"
        />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <p className="text-body text-neutral-muted">{label}</p>
    </div>
  )
}
