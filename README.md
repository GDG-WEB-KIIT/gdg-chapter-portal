# GDG Chapter Ops Portal

An internal portal for running a GDG on-campus chapter: tasks, dashboards, progress tracking, events and finance, with role-based access for Super Admins, Domain Leads, Members and Treasurers.

This repository is also a **one-month probation project**. New members build it in teams by picking up issues from the backlog. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Tech stack

| Part                 | Tools                                     |
| -------------------- | ----------------------------------------- |
| Frontend (`client/`) | React, Vite, Tailwind CSS, React Router   |
| Backend (`server/`)  | Node.js, Express (REST API)               |
| Database             | PostgreSQL with Prisma ORM                |
| Auth                 | JWT in an httpOnly cookie, Google Sign-In |
| Tooling              | ESLint, Prettier, GitHub Actions CI       |

Why we chose this: [docs/decisions.md](docs/decisions.md).

## Getting started

### Prerequisites

- [Node.js 24](https://nodejs.org/) (comes with npm)
- [Git](https://git-scm.com/)
- PostgreSQL, only once you work on database issues (the starter runs without it)

### 1. Clone

```bash
git clone https://github.com/GDG-WEB-KIIT/gdg-chapter-portal.git
cd gdg-chapter-portal
```

### 2. Run the server (API)

```bash
cd server
cp .env.example .env     # then edit .env if needed
npm install
npm run dev
```

Open http://localhost:4000/api/health. You should see `{"status":"ok"}`.

### 3. Run the client (website)

In a **second terminal**:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. The page shows "API status: ok" when the server is running too.

## Demo data & accounts

Once PostgreSQL is running and migrations are applied (`npx prisma migrate dev`), populate the database with realistic demo data (5 domains, 20 users, 50 tasks, 5 past/upcoming events with RSVPs and attendance, 1 month of transactions, and 4 reimbursements):

```bash
cd server
npx prisma db seed
```

The seed script is safe to run more than once (idempotent) and computes dates relative to today.

> **Demo accounts only (local/staging use):** All seeded users use fictional names, synthetic `@gdg-demo.test` emails, and the shared password `DemoPass123!`. Never use these credentials in production.

| Role                       | Name           | Email                       | Password       | Notes                                    |
| -------------------------- | -------------- | --------------------------- | -------------- | ---------------------------------------- |
| **Super Admin**            | Aarav Sen      | `admin@gdg-demo.test`       | `DemoPass123!` | Full chapter access                      |
| **Super Admin** (co-admin) | Meera Nair     | `co-admin@gdg-demo.test`    | `DemoPass123!` | Second admin (safe to test role edits)   |
| **Treasurer**              | Rohan Kulkarni | `treasurer@gdg-demo.test`   | `DemoPass123!` | Finance ledger, budgets, reimbursements  |
| **Domain Lead**            | Ananya Verma   | `lead.web@gdg-demo.test`    | `DemoPass123!` | Lead in **Web Dev**, Member in **Cloud** |
| **Domain Lead**            | Kabir Rao      | `lead.cloud@gdg-demo.test`  | `DemoPass123!` | Lead in **Cloud**, Member in **AI/ML**   |
| **Member**                 | Arjun Das      | `member.web1@gdg-demo.test` | `DemoPass123!` | Member in **Web Dev** & **UI/UX Design** |

## Useful commands

Run these inside `client/` or `server/`:

| Command          | What it does                                                  |
| ---------------- | ------------------------------------------------------------- |
| `npm run dev`    | Start in development mode (reloads on save)                   |
| `npm run lint`   | Check code with ESLint. CI runs this on every PR.             |
| `npm run format` | Format code with Prettier                                     |
| `npm run build`  | Client: production build. Server: validate the Prisma schema. |

## Data model

The core tables and how they relate. Roles live in `memberships`, so a user can be a Member in one domain and a Lead in another. Full details: [docs/data-model.md](docs/data-model.md). More diagrams: [docs/architecture.md](docs/architecture.md).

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

## Folder map

```
client/                 React frontend
  src/main.jsx          App entry point (sets up the router)
  src/App.jsx           Routes: add pages here
  src/components/       Shared UI components: Layout, Navbar and Sidebar
  src/pages/            One file per page
server/                 Express API
  src/index.js          Starts the server
  src/app.js            Express app, middleware and routes
  prisma/schema.prisma  Database tables (Prisma)
  prisma.config.js      Prisma settings (reads DATABASE_URL)
docs/                   Decisions, roles, data model, weekly plan
scripts/                Backlog setup scripts (issues.json, create-issues)
.github/                Issue/PR templates, CODEOWNERS, CI workflow
```

## Docs

- [CONTRIBUTING.md](CONTRIBUTING.md): branches, commits, pull requests, reviews
- [docs/weekly-plan.md](docs/weekly-plan.md): the four-week plan
- [docs/roles-and-permissions.md](docs/roles-and-permissions.md): who can do what
- [docs/architecture.md](docs/architecture.md): how client, server and database fit together (diagrams)
- [docs/data-model.md](docs/data-model.md): database tables
- [docs/decisions.md](docs/decisions.md): technical decisions
