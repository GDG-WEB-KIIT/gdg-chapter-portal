import { useState } from 'react'
import { Link } from 'react-router'
import EmptyState from '../components/EmptyState.jsx'

// TODO(#29, #47): replace mock data with GET /api/tasks?assigneeId=me and GET /api/events.
// Shapes match docs/api.md. Reuse shared task/event list components once #29/#47 land.
const MOCK_TASKS = [
  {
    id: 101,
    title: 'Build login form validation',
    status: 'in_progress',
    priority: 'high',
    deadline: '2026-12-27',
  },
  {
    id: 102,
    title: 'Design event poster (A4 & IG)',
    status: 'todo',
    priority: 'medium',
    deadline: '2026-12-30',
  },
  {
    id: 103,
    title: 'Draft January newsletter copy',
    status: 'in_review',
    priority: 'low',
    deadline: '2027-01-02',
  },
  {
    id: 104,
    title: 'Review workshop slide deck',
    status: 'todo',
    priority: 'medium',
    deadline: '2027-01-05',
  },
  {
    id: 105,
    title: 'Prepare demo repo for study jam',
    status: 'in_progress',
    priority: 'high',
    deadline: '2027-01-08',
  },
  {
    id: 106,
    title: 'Document API error responses',
    status: 'todo',
    priority: 'low',
    deadline: '2027-01-12',
  },
  {
    id: 107,
    title: 'Set up ESLint config',
    status: 'done',
    priority: 'low',
    deadline: '2026-12-20',
  },
]

const MOCK_EVENTS = [
  {
    id: 201,
    title: 'Cloud Study Jam Kickoff',
    location: 'Room 302, Block B',
    startsAt: '2027-01-03T11:30:00Z',
    myRsvp: 'attending',
  },
  {
    id: 202,
    title: 'Monthly Chapter Sync',
    location: 'Main auditorium',
    startsAt: '2027-01-07T12:00:00Z',
    myRsvp: null,
  },
  {
    id: 203,
    title: 'Winter Hackathon',
    location: 'Main auditorium',
    startsAt: '2027-01-15T04:30:00Z',
    myRsvp: 'volunteer',
  },
  {
    id: 204,
    title: 'Flutter Hands-on Lab',
    location: 'Lab 104',
    startsAt: '2027-01-22T09:00:00Z',
    myRsvp: null,
  },
]

const STATUS_META = [
  { key: 'todo', label: 'To do' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'in_review', label: 'In review' },
  { key: 'done', label: 'Done' },
]

const PRIORITY_BADGE = {
  high: 'status-danger',
  medium: 'status-warning',
  low: 'bg-neutral-subtle text-neutral-muted',
}

const RSVP_LABEL = { attending: 'Attending', volunteer: 'Volunteer' }

function getTodayIso() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function formatEventDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function MemberDashboardPage() {
  const [now] = useState(() => Date.now())
  const tasks = MOCK_TASKS
  const events = MOCK_EVENTS
  const today = getTodayIso()

  const counts = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] ?? 0) + 1
    return acc
  }, {})

  const upcomingDeadlines = tasks
    .filter((t) => t.status !== 'done' && t.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 5)

  const upcomingEvents = events
    .filter((e) => new Date(e.endsAt ?? e.startsAt).getTime() >= now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .slice(0, 3)

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-page-heading font-bold text-neutral-text">Dashboard</h1>
        <p className="text-body text-neutral-muted">
          Track your tasks, upcoming deadlines, and chapter events.
        </p>
      </header>

      <div aria-label="Task counts by status" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATUS_META.map(({ key, label }) => (
          <Link
            key={key}
            to={`/tasks?assigneeId=me&status=${key}`}
            className="portal-card transition-colors hover:bg-neutral-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
          >
            <p className="text-small-label font-semibold text-neutral-muted">{label}</p>
            <p className="mt-1 text-metric font-bold text-neutral-text">{counts[key] ?? 0}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="portal-card lg:col-span-2">
          <div className="flex items-center justify-between gap-2 border-b border-neutral-divider pb-3">
            <h2 className="text-section-heading font-semibold text-neutral-text">
              Upcoming deadlines
            </h2>
            <Link
              to="/tasks?assigneeId=me"
              className="text-small-label font-semibold text-neutral-muted hover:text-neutral-text"
            >
              View my tasks
            </Link>
          </div>

          {upcomingDeadlines.length ? (
            <ul className="divide-y divide-neutral-divider">
              {upcomingDeadlines.map((task) => {
                const overdue = task.deadline < today
                return (
                  <li key={task.id}>
                    <Link
                      to={`/tasks/${task.id}`}
                      className="-mx-2 flex flex-col gap-1.5 rounded-md px-2 py-3 transition-colors hover:bg-neutral-subtle sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="min-w-0 truncate text-body font-medium text-neutral-text">
                        {task.title}
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 text-status-label font-semibold capitalize ${PRIORITY_BADGE[task.priority] ?? PRIORITY_BADGE.low}`}
                        >
                          {task.priority}
                        </span>
                        <span
                          className={`text-metadata ${overdue ? 'font-semibold text-danger-text' : 'text-neutral-muted'}`}
                        >
                          {overdue
                            ? `Overdue · ${formatDate(task.deadline)}`
                            : formatDate(task.deadline)}
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState
              title="No upcoming deadlines"
              description="Pending tasks with deadlines will appear here once assigned."
              action={
                <Link to="/tasks" className="btn-secondary text-control-label">
                  Browse tasks
                </Link>
              }
              compact
            />
          )}
        </section>

        <section className="portal-card">
          <div className="flex items-center justify-between gap-2 border-b border-neutral-divider pb-3">
            <h2 className="text-section-heading font-semibold text-neutral-text">
              Upcoming events
            </h2>
            <Link
              to="/events"
              className="text-small-label font-semibold text-neutral-muted hover:text-neutral-text"
            >
              View all
            </Link>
          </div>

          {upcomingEvents.length ? (
            <ul className="divide-y divide-neutral-divider">
              {upcomingEvents.map((event) => (
                <li key={event.id}>
                  <Link
                    to={`/events/${event.id}`}
                    className="-mx-2 block space-y-1 rounded-md px-2 py-3 transition-colors hover:bg-neutral-subtle"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-body font-medium text-neutral-text">{event.title}</span>
                      {event.myRsvp && (
                        <span className="status-success shrink-0 rounded px-2 py-0.5 text-status-label font-semibold">
                          {RSVP_LABEL[event.myRsvp] ?? event.myRsvp}
                        </span>
                      )}
                    </div>
                    <p className="text-metadata text-neutral-muted">
                      {[formatEventDate(event.startsAt), event.location]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No upcoming events"
              description="Check the events page for future workshops and chapter meetups."
              action={
                <Link to="/events" className="btn-secondary text-control-label">
                  View events
                </Link>
              }
              compact
            />
          )}
        </section>
      </div>
    </section>
  )
}
