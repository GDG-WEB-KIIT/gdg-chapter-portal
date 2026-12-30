function DefaultEmptyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 12h4.19a1.5 1.5 0 0 1 1.34.83l.44.88a1.5 1.5 0 0 0 1.34.83h1.88a1.5 1.5 0 0 0 1.34-.83l.44-.88a1.5 1.5 0 0 1 1.34-.83h4.19M5.25 6.75h13.5a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-7.5a1.5 1.5 0 0 1 1.5-1.5Z"
      />
    </svg>
  )
}

export default function EmptyState({
  title,
  description,
  icon,
  action,
  actionLabel,
  onAction,
  compact = false,
  className = '',
}) {
  const padding = compact ? 'px-3 py-6' : 'px-4 py-10'

  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 text-center ${padding} ${className}`}
    >
      <div
        aria-hidden="true"
        className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-subtle text-neutral-muted"
      >
        {icon ?? <DefaultEmptyIcon />}
      </div>
      <h3 className="text-section-heading font-semibold text-neutral-text">{title}</h3>
      {description && <p className="max-w-sm text-body text-neutral-muted">{description}</p>}
      {(action || (actionLabel && onAction)) && (
        <div className="mt-2">
          {action ?? (
            <button
              type="button"
              onClick={onAction}
              className="btn-secondary cursor-pointer text-control-label"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
