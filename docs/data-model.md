# Data model

The schema lives in [`server/prisma/schema.prisma`](../server/prisma/schema.prisma). This page explains it. If the two ever disagree, the schema file is right and this page needs fixing.

## Tables

| Table              | Purpose                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `users`            | Everyone who can log in.                                                                        |
| `domains`          | Chapter domains such as Web Dev, Cloud, AI/ML. Created by the admin, never hardcoded.           |
| `memberships`      | Links a user to a domain with a role (`user_id`, `domain_id`, `role`). A user can have several. |
| `tasks`            | Work items: title, description, domain, deadline, priority, status, links.                      |
| `task_assignees`   | Which users are assigned to which task (a task can have several assignees).                     |
| `task_comments`    | Comments on a task.                                                                             |
| `task_attachments` | Links and files attached to a task.                                                             |
| `events`           | Chapter events and meetings.                                                                    |
| `event_rsvps`      | RSVPs and volunteer sign-ups for an event.                                                      |
| `attendance`       | Who actually attended an event or meeting.                                                      |
| `transactions`     | Finance ledger entries: income or expense, category, date, optional event link.                 |
| `reimbursements`   | Reimbursement requests from members, with approval status.                                      |
| `announcements`    | Chapter-wide or per-domain announcements.                                                       |
| `notifications`    | In-app notifications for a user.                                                                |
| `activity_logs`    | Audit trail of important actions (especially finance and role changes).                         |

## Roles

- **Domain roles** (`member`, `lead`) live in `memberships`, one row per user per domain. The pair `(user_id, domain_id)` is unique, so a user cannot join the same domain twice.
- **Chapter-wide roles** (`super_admin`, `treasurer`) are not tied to a domain, so they live in `users.chapter_roles`, a list that is empty for most users. A user can hold both, and they add to any domain roles the user has. This matches `chapterRoles` in the API.

## Conventions

- Prisma models use camelCase (`domainId`) and map to the snake_case names on this page (`domain_id`).
- IDs are auto-increment integers.
- Money (`amount`, `budget`) is an integer number of **paise**, never a float: `150000` is ₹1,500.
- `deadline` and transaction `date` are calendar dates. Everything ending in `_at` is a timestamp.
- Domains are archived, never deleted. The database refuses to delete a domain that still has tasks, events or announcements.
- Deleting a task or event also deletes its assignees, comments, attachments, RSVPs and attendance.

## Enums

| Enum                  | Values                                     |
| --------------------- | ------------------------------------------ |
| `ChapterRole`         | `super_admin`, `treasurer`                 |
| `MembershipRole`      | `member`, `lead`                           |
| `TaskStatus`          | `todo`, `in_progress`, `in_review`, `done` |
| `TaskPriority`        | `low`, `medium`, `high`                    |
| `RsvpType`            | `attending`, `volunteer`                   |
| `TransactionType`     | `income`, `expense`                        |
| `ReimbursementStatus` | `pending`, `approved`, `rejected`, `paid`  |

## Task status flow

```
To Do → In Progress → In Review → Done
```

Only a lead or admin can approve a move to **Done**. Set `tasks.completed_at` at that moment: progress (#44) and the leaderboard (#63) use it.

Every task needs a domain (`tasks.domain_id` is required), including checklist tasks for a chapter-wide event (#50). Pick the domain that does the work. Task permissions are per domain, so this is intended. Don't make the column optional.

## Reimbursements and the ledger

Approving a reimbursement creates an expense in `transactions` with `reimbursement_id` set. That column is unique, so one request can never create two expenses.

## ER diagram

`PK` primary key, `FK` foreign key, `UK` unique. `task_assignees`, `event_rsvps` and `attendance` use the pair `(event_id or task_id, user_id)` as their primary key.

```mermaid
erDiagram
  users ||--o{ memberships : "belongs to"
  domains ||--o{ memberships : has
  domains ||--o{ tasks : contains
  domains |o--o{ events : hosts
  domains |o--o{ announcements : "scoped to"
  users ||--o{ tasks : creates
  tasks ||--o{ task_assignees : "assigned to"
  users ||--o{ task_assignees : "works on"
  tasks ||--o{ task_comments : has
  users ||--o{ task_comments : writes
  tasks ||--o{ task_attachments : has
  users ||--o{ task_attachments : adds
  events |o--o{ tasks : "checklist of"
  users ||--o{ events : creates
  events ||--o{ event_rsvps : has
  users ||--o{ event_rsvps : makes
  events ||--o{ attendance : records
  users ||--o{ attendance : "attends / marks"
  events |o--o{ transactions : "budget for"
  users ||--o{ transactions : records
  reimbursements |o--o| transactions : "paid by"
  events |o--o{ reimbursements : "spent on"
  users ||--o{ reimbursements : "requests / reviews"
  users ||--o{ announcements : posts
  users ||--o{ notifications : receives
  users ||--o{ activity_logs : performs

  users {
    int id PK
    string name
    string email UK
    string password_hash "null for Google-only users"
    string avatar_url
    ChapterRole[] chapter_roles "super_admin, treasurer"
    timestamp created_at
    timestamp updated_at
  }
  domains {
    int id PK
    string name UK
    string description
    boolean archived
    timestamp created_at
    timestamp updated_at
  }
  memberships {
    int id PK
    int user_id FK "UK with domain_id"
    int domain_id FK
    MembershipRole role "member or lead"
    timestamp created_at
  }
  tasks {
    int id PK
    string title
    string description
    int domain_id FK
    int event_id FK "optional"
    int created_by_id FK
    TaskStatus status
    TaskPriority priority
    date deadline
    timestamp completed_at
    timestamp created_at
    timestamp updated_at
  }
  task_assignees {
    int task_id PK, FK
    int user_id PK, FK
    timestamp assigned_at
  }
  task_comments {
    int id PK
    int task_id FK
    int author_id FK
    string body
    timestamp created_at
  }
  task_attachments {
    int id PK
    int task_id FK
    int added_by_id FK
    string url
    string label
    timestamp created_at
  }
  events {
    int id PK
    string title
    string description
    string location
    timestamp starts_at
    timestamp ends_at
    int domain_id FK "null = chapter-wide"
    int budget "paise"
    int created_by_id FK
    timestamp created_at
    timestamp updated_at
  }
  event_rsvps {
    int event_id PK, FK
    int user_id PK, FK
    RsvpType type "attending or volunteer"
    timestamp created_at
  }
  attendance {
    int event_id PK, FK
    int user_id PK, FK
    boolean present
    int marked_by_id FK
    timestamp marked_at
  }
  transactions {
    int id PK
    TransactionType type "income or expense"
    int amount "paise"
    string category
    date date
    string description
    int event_id FK "optional"
    int reimbursement_id FK, UK "optional"
    int created_by_id FK
    timestamp created_at
    timestamp updated_at
  }
  reimbursements {
    int id PK
    int requester_id FK
    int amount "paise"
    string reason
    string receipt_url
    int event_id FK "optional"
    ReimbursementStatus status
    int reviewed_by_id FK
    string review_note
    timestamp reviewed_at
    timestamp created_at
    timestamp updated_at
  }
  announcements {
    int id PK
    string title
    string body
    int domain_id FK "null = chapter-wide"
    int author_id FK
    timestamp created_at
    timestamp updated_at
  }
  notifications {
    int id PK
    int user_id FK
    string message
    string link
    timestamp read_at "null = unread"
    timestamp created_at
  }
  activity_logs {
    int id PK
    int user_id FK
    string action
    json details
    timestamp created_at
  }
```

## Working with the schema

From `server/`, with `DATABASE_URL` set in `.env`:

```bash
npx prisma migrate dev     # create the database and apply migrations
npx prisma generate        # rebuild the client after changing the schema
```

To change the schema, edit `schema.prisma`, then run `npx prisma migrate dev --name short-description` and commit the new folder in `prisma/migrations/`. Never edit a migration that is already on `main`.
