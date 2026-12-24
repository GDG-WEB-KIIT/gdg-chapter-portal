import { useState } from 'react'
import { Link } from 'react-router'

// TODO: replace with AuthContext (#17) and PATCH /api/users/me.
const INITIAL_USER = {
  name: 'Sahil Agarwal',
  email: 'sahil@example.com',
  avatar: '',
  memberships: [
    { id: 'web-dev', domain: 'Web Development', role: 'member' },
    { id: 'cloud', domain: 'Cloud', role: 'lead' },
  ],
}

const CONTRIBUTION_METRICS = [
  { label: 'Tasks completed', value: '—', note: 'Tracked in #44' },
  { label: 'On-time rate', value: '—', note: 'Tracked in #44' },
  { label: 'Events attended', value: '—', note: 'Tracked in #51' },
]

const ROLE_STYLES = {
  lead: 'bg-primary-action text-primary-on-action',
  member: 'border border-neutral-divider bg-neutral-subtle text-neutral-muted',
}

const CARD = 'rounded-xl border border-neutral-divider bg-neutral-surface'
const DT = 'text-small-label font-semibold uppercase tracking-wider text-neutral-muted'
const BTN_PRIMARY = 'btn-primary text-control-label cursor-pointer'
const BTN_SECONDARY = 'btn-secondary text-control-label cursor-pointer'

function getInitials(name) {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('')
}

function isValidAvatarUrl(value) {
  if (!value) return true
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

function Field({ id, label, error, hint, ...props }) {
  const message = error || hint
  const messageId = `${id}-message`
  const tone = error ? 'text-danger-text' : 'text-neutral-muted'
  return (
    <div>
      <label htmlFor={id} className="text-control-label mb-1.5 block text-neutral-text">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        className="field-control text-body"
        {...props}
      />
      {message && (
        <p id={messageId} className={`text-metadata mt-1.5 ${tone}`}>
          {message}
        </p>
      )}
    </div>
  )
}

export default function ProfilePage() {
  const [user, setUser] = useState(INITIAL_USER)
  const [draft, setDraft] = useState({ name: user.name, avatar: user.avatar })
  const [isEditing, setIsEditing] = useState(false)
  const [errors, setErrors] = useState({})
  const [savedNotice, setSavedNotice] = useState(false)
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null)

  const previewAvatar = (isEditing ? draft.avatar : user.avatar).trim()
  const showImage = previewAvatar && previewAvatar !== failedAvatarUrl
  const initials = getInitials(isEditing ? draft.name || user.name : user.name) || '?'

  function toggleEdit(open) {
    setDraft({ name: user.name, avatar: user.avatar })
    setErrors({})
    if (open) setSavedNotice(false)
    setIsEditing(open)
  }

  function handleChange({ target: { name, value } }) {
    setDraft((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev))
  }

  function handleSave(event) {
    event.preventDefault()
    const name = draft.name.trim()
    const avatar = draft.avatar.trim()
    const nextErrors = {
      ...(!name && { name: 'Display name is required.' }),
      ...(!isValidAvatarUrl(avatar) && {
        avatar: 'Enter a valid http:// or https:// URL, or leave blank.',
      }),
    }
    if (Object.keys(nextErrors).length) return setErrors(nextErrors)
    setUser((prev) => ({ ...prev, name, avatar }))
    setErrors({})
    setIsEditing(false)
    setSavedNotice(true)
  }

  return (
    <section>
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 border-b border-neutral-divider pb-6">
          <Link to="/" className="text-body text-neutral-muted hover:text-neutral-text">
            ← Back to home
          </Link>
          <h1 className="text-page-heading mt-2 font-bold text-neutral-text">Profile</h1>
          <p className="text-body mt-1 text-neutral-muted">
            Manage your details and chapter domains.
          </p>
        </header>

        {savedNotice && (
          <div
            role="status"
            className="status-success text-body mb-6 flex items-center justify-between gap-4 rounded-lg border border-success-text/20 px-4 py-2.5"
          >
            <span>Profile updated locally. Changes will persist once the API is connected.</span>
            <button
              type="button"
              onClick={() => setSavedNotice(false)}
              className="text-small-label shrink-0 cursor-pointer underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className={CARD}>
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                {showImage ? (
                  <img
                    src={previewAvatar}
                    alt={`${user.name}'s avatar`}
                    onError={() => setFailedAvatarUrl(previewAvatar)}
                    className="h-16 w-16 shrink-0 rounded-full object-cover ring-1 ring-neutral-divider"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="text-section-heading flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-neutral-subtle font-semibold text-neutral-text ring-1 ring-neutral-divider"
                  >
                    {initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="text-section-heading truncate font-semibold text-neutral-text">
                    {user.name}
                  </h2>
                  <p className="text-body truncate text-neutral-muted">{user.email}</p>
                </div>
                {!isEditing && (
                  <button type="button" onClick={() => toggleEdit(true)} className={BTN_SECONDARY}>
                    Edit profile
                  </button>
                )}
              </div>

              <div className="border-t border-neutral-divider p-6">
                {isEditing ? (
                  <form
                    onSubmit={handleSave}
                    onKeyDown={(e) => e.key === 'Escape' && toggleEdit(false)}
                    noValidate
                    className="space-y-4"
                  >
                    <Field
                      id="profile-name"
                      name="name"
                      type="text"
                      label="Display name"
                      value={draft.name}
                      onChange={handleChange}
                      error={errors.name}
                      autoFocus
                    />
                    <Field
                      id="profile-avatar"
                      name="avatar"
                      type="url"
                      label="Avatar URL"
                      value={draft.avatar}
                      onChange={handleChange}
                      placeholder="https://example.com/photo.jpg"
                      error={errors.avatar}
                      hint="Leave blank to display your initials instead."
                    />
                    <div className="flex items-center gap-3 pt-2">
                      <button type="submit" className={BTN_PRIMARY}>
                        Save changes
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleEdit(false)}
                        className={BTN_SECONDARY}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <dl className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <dt className={DT}>Display name</dt>
                      <dd className="text-body mt-1 text-neutral-text">{user.name}</dd>
                    </div>
                    <div>
                      <dt className={DT}>Email</dt>
                      <dd className="text-body mt-1 text-neutral-text">{user.email}</dd>
                      <p className="text-metadata mt-0.5 text-neutral-muted">
                        Email can&apos;t be changed here
                      </p>
                    </div>
                  </dl>
                )}
              </div>
            </section>

            <section className={`${CARD} p-6`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-section-heading font-semibold text-neutral-text">
                  Contribution summary
                </h2>
                <span className="text-metadata rounded-md bg-neutral-subtle px-2 py-0.5 text-neutral-muted">
                  Coming soon
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {CONTRIBUTION_METRICS.map(({ label, value, note }) => (
                  <div
                    key={label}
                    className="rounded-lg border border-neutral-divider bg-neutral-subtle p-4"
                  >
                    <p className="text-small-label text-neutral-muted">{label}</p>
                    <p className="text-metric mt-1.5 font-bold text-neutral-text">{value}</p>
                    <p className="text-metadata mt-1 text-neutral-muted">{note}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className={`${CARD} p-6`}>
              <div className="flex items-center justify-between">
                <h2 className="text-section-heading font-semibold text-neutral-text">Domains</h2>
                <span className="text-metadata text-neutral-muted">{user.memberships.length}</span>
              </div>
              {user.memberships.length ? (
                <ul className="mt-4 divide-y divide-neutral-divider">
                  {user.memberships.map(({ id, domain, role }) => (
                    <li
                      key={id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <span className="text-body text-neutral-text">{domain}</span>
                      <span
                        className={`text-status-label rounded-md px-2 py-0.5 font-semibold capitalize ${ROLE_STYLES[role] ?? ROLE_STYLES.member}`}
                      >
                        {role}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-body mt-4 text-neutral-muted">No domains assigned yet.</p>
              )}
              <p className="text-metadata mt-4 border-t border-neutral-divider pt-4 text-neutral-muted">
                Domain roles are managed by a chapter admin.
              </p>
            </section>

            <section className={`${CARD} p-5`}>
              <h2 className={DT}>Privacy</h2>
              <p className="text-metadata mt-1.5 leading-relaxed text-neutral-muted">
                Only you can edit your profile once auth (#17) is connected.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </section>
  )
}
