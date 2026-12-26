# Architecture

How the pieces of the portal fit together. GitHub renders the diagrams below automatically.

Solid boxes exist in the starter today. Dashed boxes are planned; the issue number says who builds them.

## System overview

```mermaid
flowchart LR
  user(["Chapter member<br/>browser"])
  google["Google Identity<br/>Sign-In"]

  subgraph client["client/ - React + Vite + Tailwind"]
    router["React Router<br/>pages and layout"]
    auth_ctx["AuthContext<br/>current user #17"]
  end

  subgraph server["server/ - Node + Express REST API"]
    mw["Middleware<br/>cors, json, cookieParser"]
    authmw["requireAuth #15<br/>RBAC role + domain #18"]
    routes["Routes /api/*<br/>health, auth, domains, tasks,<br/>events, finance, ..."]
    prisma["Prisma Client"]
  end

  db[("PostgreSQL")]

  user --> router
  router --> auth_ctx
  router -- "fetch /api/*<br/>JWT in httpOnly cookie" --> mw
  user -. "Sign in with Google #16" .-> google
  google -. "ID token" .-> routes
  mw --> authmw --> routes --> prisma --> db

  classDef planned stroke-dasharray: 5 5
  class auth_ctx,authmw,google planned
```

In development the Vite dev server (port 5173) proxies every `/api/*` request to Express (port 4000), so the browser only ever talks to one origin. See `client/vite.config.js`.

## Request flow: a member moves a task to In Review

```mermaid
sequenceDiagram
  actor M as Member
  participant C as client (React)
  participant A as Express API
  participant R as requireAuth + RBAC
  participant P as Prisma
  participant D as PostgreSQL

  M->>C: Clicks "Submit for review"
  C->>A: PATCH /api/tasks/42/status (cookie sent automatically)
  A->>R: Check JWT, then role + domain
  alt not logged in
    R-->>C: 401
  else not allowed (e.g. not an assignee)
    R-->>C: 403
  else allowed
    R->>P: update task status
    P->>D: UPDATE tasks ...
    D-->>P: updated row
    P-->>A: task
    A-->>C: 200 + task JSON
    C-->>M: Card moves to "In Review"
  end
```

Only a Domain Lead of the task's domain (or a Super Admin) can then move it to **Done** (#30).

## Data model at a glance

This shows the core relationships. The full schema and ER diagram are in [data-model.md](data-model.md).

```mermaid
erDiagram
  users ||--o{ memberships : has
  domains ||--o{ memberships : has
  domains ||--o{ tasks : contains
  tasks ||--o{ task_assignees : "assigned to"
  users ||--o{ task_assignees : works_on
  tasks ||--o{ task_comments : has
  tasks ||--o{ task_attachments : has
  events ||--o{ event_rsvps : has
  users ||--o{ event_rsvps : makes
  events ||--o{ attendance : records
  events |o--o{ transactions : "budget for"
  users ||--o{ reimbursements : requests
  users ||--o{ notifications : receives
  users ||--o{ activity_logs : performs
  domains |o--o{ announcements : "scoped to"

  memberships {
    int user_id
    int domain_id
    string role "member or lead"
  }
```

## Deployment (planned, #72)

```mermaid
flowchart LR
  gh["GitHub<br/>main branch"] -- "PR merged, CI green" --> host_fe["Static host<br/>client build"]
  gh --> host_api["Node host<br/>Express API"]
  host_fe -- "HTTPS /api/*" --> host_api
  host_api --> pg[("Hosted PostgreSQL")]
  secrets["Env vars on host<br/>DATABASE_URL, JWT_SECRET,<br/>GOOGLE_CLIENT_ID"] -.-> host_api
```

The hosting providers are not chosen yet. That decision belongs in `docs/decisions.md`.
