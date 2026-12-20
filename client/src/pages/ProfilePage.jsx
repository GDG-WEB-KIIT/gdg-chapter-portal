import { useState } from 'react'
import { Link } from 'react-router'

// TODO: replace with AuthContext (#17) and PATCH /api/users/me.
const INITIAL_USER = {
  name: 'Sahil Agarwal',
  email: 'sahil@example.com',
  avatar: 'https://i.pravatar.cc/150?img=12',
  status: 'Active member',
  memberships: [
    { id: 'web-dev', domain: 'Web Development', role: 'member' },
    { id: 'cloud', domain: 'Cloud', role: 'lead' },
  ],
}

const CONTRIBUTION_METRICS = [
  { label: 'Tasks completed', value: '—', note: 'Tracked in #44' },
  { label: 'On-time rate', value: '—', note: 'Tracked in #44' },
  { label: 'Events attended', value: '—', note: 'Tracked in #63' },
]

const ROLE_STYLES = {
  lead: 'bg-blue-500/10 text-blue-300 ring-blue-500/25',
  member: 'bg-neutral-800 text-neutral-300 ring-neutral-700',
}

const CARD = 'rounded-xl border border-neutral-800 bg-[#121214]'
const DT = 'text-xs font-medium uppercase tracking-wider text-neutral-500'
const INPUT =
  'w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white placeholder-neutral-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
const BTN_SECONDARY =
  'cursor-pointer rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'

const getInitials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')

function isValidAvatarUrl(value) {
  if (!value) return true
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

function Field({ id, label, error, hint, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-neutral-300">
        {label}
      </label>
      <input id={id} aria-invalid={Boolean(error)} className={INPUT} {...props} />
      {(error || hint) && (
        <p className={`mt-1.5 text-xs ${error ? 'text-red-400' : 'text-neutral-500'}`}>
          {error || hint}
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
    const nextErrors = {}
    if (!name) nextErrors.name = 'Display name is required.'
    if (!isValidAvatarUrl(avatar)) {
      nextErrors.avatar = 'Enter a valid http:// or https:// URL, or leave blank.'
    }
    if (Object.keys(nextErrors).length) return setErrors(nextErrors)

    setUser((prev) => ({ ...prev, name, avatar }))
    setErrors({})
    setIsEditing(false)
    setSavedNotice(true)
  }

  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-10 text-neutral-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-3 border-b border-neutral-800 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link to="/" className="text-sm text-neutral-400 hover:text-neutral-200">
              ← Back to home
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">Profile</h1>
            <p className="mt-1 text-sm text-neutral-400">
              Manage your account details and review your chapter domains.
            </p>
          </div>
          <span className="inline-flex w-fit rounded-full bg-neutral-900 px-3 py-1 text-xs font-medium text-neutral-300 ring-1 ring-inset ring-neutral-800">
            {user.status}
          </span>
        </header>

        {savedNotice && (
          <div
            role="status"
            className="mb-6 flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300"
          >
            <span>Profile updated locally. Changes will persist once the API is connected.</span>
            <button
              type="button"
              onClick={() => setSavedNotice(false)}
              className="cursor-pointer text-xs text-emerald-200/80 hover:text-emerald-100"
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
                    className="h-16 w-16 shrink-0 rounded-full object-cover ring-1 ring-neutral-700"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-lg font-medium text-neutral-200 ring-1 ring-neutral-700"
                  >
                    {initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-lg font-semibold text-white">{user.name}</h2>
                  <p className="truncate text-sm text-neutral-400">{user.email}</p>
                </div>
                {!isEditing && (
                  <button type="button" onClick={() => toggleEdit(true)} className={BTN_SECONDARY}>
                    Edit profile
                  </button>
                )}
              </div>

              <div className="border-t border-neutral-800 p-6">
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
                      <button
                        type="submit"
                        className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                      >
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
                      <dd className="mt-1 text-sm text-neutral-200">{user.name}</dd>
                    </div>
                    <div>
                      <dt className={DT}>Email</dt>
                      <dd className="mt-1 text-sm text-neutral-200">{user.email}</dd>
                      <p className="mt-0.5 text-xs text-neutral-500">Managed by Google Sign-In</p>
                    </div>
                  </dl>
                )}
              </div>
            </section>

            <section className={`${CARD} p-6`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">Contribution summary</h2>
                <span className="rounded-md bg-neutral-800/80 px-2 py-0.5 text-xs text-neutral-400">
                  Coming soon
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {CONTRIBUTION_METRICS.map(({ label, value, note }) => (
                  <div
                    key={label}
                    className="rounded-lg border border-neutral-800/80 bg-neutral-950/60 p-4"
                  >
                    <p className="text-xs text-neutral-400">{label}</p>
                    <p className="mt-1.5 text-2xl font-semibold text-neutral-200">{value}</p>
                    <p className="mt-1 text-xs text-neutral-500">{note}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className={`${CARD} p-6`}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Domains</h2>
                <span className="text-xs text-neutral-500">{user.memberships.length}</span>
              </div>
              {user.memberships.length > 0 ? (
                <ul className="mt-4 divide-y divide-neutral-800">
                  {user.memberships.map(({ id, domain, role }) => (
                    <li
                      key={id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="text-sm text-neutral-200">{domain}</span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${ROLE_STYLES[role] ?? ROLE_STYLES.member}`}
                      >
                        {role}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-neutral-400">No domains assigned yet.</p>
              )}
              <p className="mt-4 border-t border-neutral-800 pt-4 text-xs text-neutral-500">
                Domain roles are managed by a chapter admin.
              </p>
            </section>

            <section className={`${CARD} p-5`}>
              <h2 className={DT}>Privacy</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                Only you can edit your profile. Changes will be scoped to your account once auth
                (#17) is connected.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}
