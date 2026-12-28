# API contract (draft)

REST contract for the GDG Chapter Ops Portal (issue #10). Frontend can mock these responses while the backend is being built. Permissions follow [roles-and-permissions.md](./roles-and-permissions.md). If the two disagree, that file wins.

## Conventions

- Base path is `/api`. Request and response bodies are JSON with `camelCase` fields.
- IDs are integers. Enum values are lowercase `snake_case`.
- Timestamps are ISO 8601 UTC (`2026-12-21T10:30:00Z`). Calendar dates are `YYYY-MM-DD`.
- Money is an integer number of paise (`150000` = ₹1,500).
- Auth is a JWT in the httpOnly cookie `token` (7 days). Frontend code never reads it.
- A list returns `{ "data": [] }`. Paginated lists also return `page`, `limit` (default 20, max 100) and `total`.
- `PATCH` accepts any subset of the fields shown.

## Errors

Every error uses this shape:

```json
{ "error": "Title is required" }
```

A `400` may add per-field messages for forms:

```json
{ "error": "Validation failed", "fields": { "title": "Title is required" } }
```

## Status codes

| Code  | Meaning                                                 |
| ----- | ------------------------------------------------------- |
| `200` | Success (including updates and deletes)                 |
| `201` | Something was created                                   |
| `400` | Invalid input, duplicate, or invalid state change       |
| `401` | Not logged in, or the token is invalid or expired       |
| `403` | Logged in, but not allowed                              |
| `404` | The resource does not exist                             |
| `500` | Unexpected server error (`{ "error": "Server error" }`) |

Check in this order: login (`401`), existence (`404`), permission (`403`), input (`400`).

In "Who" lines, **Logged in** means any user, **Lead** means a lead of the resource's domain, and **Admin** means super admin.

---

## Auth

### User object

```json
{
  "id": 7,
  "name": "Asha Rao",
  "email": "asha@example.com",
  "avatarUrl": null,
  "chapterRoles": [],
  "memberships": [{ "domainId": 2, "domainName": "Web Dev", "role": "member" }]
}
```

`chapterRoles` can contain `super_admin` and `treasurer`. A membership `role` is `member` or `lead`.

### POST /api/auth/register

**Who:** Anyone. Also logs the user in.

Request:

```json
{ "name": "Asha Rao", "email": "asha@example.com", "password": "at-least-8-chars" }
```

Response `201`: [User object](#user-object). Errors: `400`.

### POST /api/auth/login

**Who:** Anyone

Request:

```json
{ "email": "asha@example.com", "password": "at-least-8-chars" }
```

Response `200`: [User object](#user-object). Errors: `400`, `401` (`"Invalid email or password"`).

### POST /api/auth/google

**Who:** Anyone. Finds or creates the user by email.

Request:

```json
{ "idToken": "google-id-token" }
```

Response `200`: [User object](#user-object). Errors: `400`, `401`.

### POST /api/auth/logout

**Who:** Anyone. Request body: none.

Response `200`:

```json
{ "message": "Logged out" }
```

### GET /api/auth/me

**Who:** Logged in. Request body: none.

Response `200`: [User object](#user-object). Errors: `401`.

### POST /api/auth/forgot-password

**Who:** Anyone

Request:

```json
{ "email": "asha@example.com" }
```

Response `200` (the same whether or not the email exists):

```json
{ "message": "If that email exists, a reset link has been sent" }
```

Errors: `400`.

### POST /api/auth/reset-password

**Who:** Anyone holding a valid reset token (single use, 30 minutes)

Request:

```json
{ "token": "reset-token", "password": "new-password" }
```

Response `200`:

```json
{ "message": "Password updated" }
```

Errors: `400`.

---

## Users

### GET /api/users?search=&page=&limit=

**Who:** Admin. Searches name and email. Request body: none.

Response `200`:

```json
{
  "data": [
    {
      "id": 7,
      "name": "Asha Rao",
      "email": "asha@example.com",
      "avatarUrl": null,
      "chapterRoles": [],
      "memberships": [{ "domainId": 2, "domainName": "Web Dev", "role": "member" }]
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 1
}
```

Errors: `401`, `403`.

### PATCH /api/users/me

**Who:** Logged in (own profile only). Roles cannot be changed here.

Request:

```json
{ "name": "Asha R.", "avatarUrl": "https://example.com/asha.png" }
```

Response `200`: [User object](#user-object). Errors: `400`, `401`.

### PUT /api/users/:id/chapter-roles

**Who:** Admin. Replaces the list. Removing the last super admin returns `400`.

Request:

```json
{ "chapterRoles": ["treasurer"] }
```

Response `200`: [User object](#user-object). Errors: `400`, `401`, `403`, `404`.

---

## Domains

### Domain object

```json
{
  "id": 2,
  "name": "Web Dev",
  "description": "Websites and web apps",
  "archived": false,
  "memberCount": 14
}
```

### GET /api/domains

**Who:** Logged in. Returns active domains only. Admin can add `?archived=true` to list archived ones. Request body: none.

Response `200`:

```json
{
  "data": [
    {
      "id": 2,
      "name": "Web Dev",
      "description": "Websites and web apps",
      "archived": false,
      "memberCount": 14
    }
  ]
}
```

Errors: `401`.

### POST /api/domains

**Who:** Admin

Request:

```json
{ "name": "Web Dev", "description": "Websites and web apps" }
```

Response `201`: [Domain object](#domain-object). Errors: `400` (including duplicate name), `401`, `403`.

### PATCH /api/domains/:id

**Who:** Admin. Also archives and unarchives: an archived domain is hidden, but its tasks are kept.

Request:

```json
{ "name": "Web Development", "description": "Websites and web apps", "archived": true }
```

Response `200`: [Domain object](#domain-object). Errors: `400`, `401`, `403`, `404`.

---

## Memberships

### GET /api/domains/:id/members

**Who:** Admin; lead or member of this domain. Request body: none.

Response `200` (as a lead; a member gets no `role`):

```json
{ "data": [{ "userId": 7, "name": "Asha Rao", "avatarUrl": null, "role": "member" }] }
```

Every caller gets `userId`, `name` and `avatarUrl`. Leads and admins also get `role`, because a lead can only remove people whose role is `member`. Only admin also gets `email`. Errors: `401`, `403`, `404`.

### POST /api/domains/:id/members

**Who:** Admin (any role); lead (`member` role only). Look the user up by exact email.

Request:

```json
{ "email": "asha@example.com", "role": "member" }
```

Response `201`:

```json
{ "userId": 7, "name": "Asha Rao", "avatarUrl": null, "role": "member" }
```

Errors: `400` (already in the domain), `401`, `403`, `404` (no such domain or user).

### PATCH /api/domains/:id/members/:userId

**Who:** Admin

Request:

```json
{ "role": "lead" }
```

Response `200`:

```json
{ "userId": 7, "name": "Asha Rao", "avatarUrl": null, "role": "lead" }
```

Errors: `400`, `401`, `403`, `404`.

### DELETE /api/domains/:id/members/:userId

**Who:** Admin; lead (only if the target is a `member`). Request body: none.

Response `200`:

```json
{ "message": "Member removed" }
```

Errors: `401`, `403`, `404`.

---

## Tasks

### Task object

```json
{
  "id": 42,
  "title": "Design event poster",
  "description": "A4 and Instagram sizes",
  "domainId": 2,
  "eventId": null,
  "status": "todo",
  "priority": "medium",
  "deadline": "2027-01-10",
  "assignees": [{ "id": 7, "name": "Asha Rao", "avatarUrl": null }],
  "links": [{ "id": 3, "label": "Brief", "url": "https://example.com/brief" }],
  "createdBy": 4,
  "createdAt": "2026-12-21T10:30:00Z",
  "updatedAt": "2026-12-21T10:30:00Z"
}
```

`status`: `todo`, `in_progress`, `in_review`, `done`. `priority`: `low`, `medium`, `high`.

**Visibility:** admin sees all tasks. Leads and members see tasks in their own domains. Everyone else gets an empty list.

### GET /api/tasks

**Who:** Logged in (filtered by visibility). Request body: none.

Optional query: `domainId`, `status`, `priority`, `assigneeId` (a number or `me`), `eventId`, `search` (title), `sort` (`deadline` or `priority`), `order` (`asc` or `desc`), `page`, `limit`.

Response `200`:

```json
{ "data": [], "page": 1, "limit": 20, "total": 0 }
```

Each item in `data` is a [Task object](#task-object). "My Tasks" uses `?assigneeId=me`. Errors: `400`, `401`.

### POST /api/tasks

**Who:** Admin; lead. Assignees must belong to the domain. Required fields: `title` and `domainId`. Everything else is optional, and `priority` defaults to `medium`.

Request:

```json
{
  "title": "Design event poster",
  "description": "A4 and Instagram sizes",
  "domainId": 2,
  "eventId": null,
  "priority": "medium",
  "deadline": "2027-01-10",
  "assigneeIds": [7]
}
```

Response `201`: [Task object](#task-object). Errors: `400`, `401`, `403`.

### GET /api/tasks/:id

**Who:** Anyone who can see the task. Request body: none.

Response `200`: [Task object](#task-object). Errors: `401`, `403`, `404`.

### PATCH /api/tasks/:id

**Who:** Admin; lead. Moving domains requires leading both. Assignees who are not in the new domain are removed. Status and assignees have their own endpoints.

Request:

```json
{
  "title": "New title",
  "description": "A4 only",
  "domainId": 3,
  "priority": "high",
  "deadline": "2027-01-12",
  "eventId": 5
}
```

Response `200`: [Task object](#task-object). Errors: `400`, `401`, `403`, `404`.

### DELETE /api/tasks/:id

**Who:** Admin; lead. Request body: none.

Response `200`:

```json
{ "message": "Task deleted" }
```

Errors: `401`, `403`, `404`.

### PUT /api/tasks/:id/assignees

**Who:** Admin; lead. Replaces the whole list.

Request:

```json
{ "assigneeIds": [7, 9] }
```

Response `200`: [Task object](#task-object). Errors: `400` (not a domain member), `401`, `403`, `404`.

### PATCH /api/tasks/:id/status

**Who:** See the table.

| From          | To            | Allowed                 |
| ------------- | ------------- | ----------------------- |
| `todo`        | `in_progress` | Assignee, lead, admin   |
| `in_progress` | `in_review`   | Assignee, lead, admin   |
| `in_review`   | `done`        | Lead, admin             |
| `in_review`   | `in_progress` | Lead, admin (rejection) |

Any other change returns `400`.

Request (`reason` is optional, only for rejection, and saved as a comment):

```json
{ "status": "in_progress", "reason": "Please fix the logo size" }
```

Response `200`: [Task object](#task-object). Errors: `400`, `401`, `403`, `404`.

### GET /api/tasks/:id/comments

**Who:** Anyone who can see the task. Oldest first. Request body: none.

Response `200`:

```json
{
  "data": [
    {
      "id": 9,
      "body": "First draft is ready",
      "author": { "id": 7, "name": "Asha Rao", "avatarUrl": null },
      "createdAt": "2026-12-21T10:30:00Z"
    }
  ]
}
```

Errors: `401`, `403`, `404`.

### POST /api/tasks/:id/comments

**Who:** Anyone who can see the task

Request:

```json
{ "body": "First draft is ready" }
```

Response `201`:

```json
{
  "id": 9,
  "body": "First draft is ready",
  "author": { "id": 7, "name": "Asha Rao", "avatarUrl": null },
  "createdAt": "2026-12-21T10:30:00Z"
}
```

Errors: `400` (empty), `401`, `403`, `404`.

### DELETE /api/tasks/:id/comments/:commentId

**Who:** The author; lead; admin. Request body: none.

Response `200`:

```json
{ "message": "Comment deleted" }
```

Errors: `401`, `403`, `404`.

### POST /api/tasks/:id/links

**Who:** Admin; lead. Only `http` and `https` URLs.

Request:

```json
{ "label": "Brief", "url": "https://example.com/brief" }
```

Response `201`:

```json
{ "id": 3, "label": "Brief", "url": "https://example.com/brief" }
```

Errors: `400`, `401`, `403`, `404`.

### DELETE /api/tasks/:id/links/:linkId

**Who:** Admin; lead. Request body: none.

Response `200`:

```json
{ "message": "Link removed" }
```

Errors: `401`, `403`, `404`.

### GET /api/tasks/export.csv

**Who:** Logged in (only visible tasks). Accepts the same filters as the list, except `page` and `limit`: the file contains every matching task. Request body: none.

Response `200` (`text/csv`, with `Content-Disposition: attachment; filename="tasks.csv"`):

```csv
id,title,domain,status,priority,deadline
42,Design event poster,Web Dev,todo,medium,2027-01-10
```

Values with commas, quotes or line breaks are quoted. Errors: `400` (invalid filter), `401`. Register this route before `/api/tasks/:id`.

---

## Events

### Event object

```json
{
  "id": 5,
  "title": "Winter Hackathon",
  "description": "24-hour build event",
  "location": "Main auditorium",
  "startsAt": "2027-01-15T04:30:00Z",
  "endsAt": "2027-01-16T04:30:00Z",
  "domainId": null,
  "myRsvp": null
}
```

`domainId: null` means chapter-wide: only admin can manage it. `myRsvp` is `attending`, `volunteer` or `null`. The event budget is not part of this object: it has its own finance endpoints.

### GET /api/events?from=&to=&domainId=

**Who:** Logged in. Soonest first. Returns events that end at or after `from` and start at or before `to`, so an event that is happening now stays in the list. `from` defaults to now. `from` and `to` are ISO 8601 timestamps, like `startsAt`. Not paginated: use `from` and `to` to limit the range. Leaving out `to` means there is no end limit. With `domainId`, you get that domain's events and chapter-wide events, so a domain calendar shows everything that affects its members. Request body: none.

Response `200`:

```json
{ "data": [] }
```

Each item in `data` is an [Event object](#event-object). Errors: `400`, `401`.

### GET /api/events/:id

**Who:** Logged in. Request body: none.

Response `200`: [Event object](#event-object). Errors: `401`, `404`.

### POST /api/events

**Who:** Admin; lead (must send their own `domainId`). Only admin can use `domainId: null` for a chapter-wide event. Leaving out `domainId` is the same as `null`, so a lead who forgets it gets `403`. Required fields: `title`, `startsAt` and `endsAt`. Everything else is optional.

Request:

```json
{
  "title": "Winter Hackathon",
  "description": "24-hour build event",
  "location": "Main auditorium",
  "startsAt": "2027-01-15T04:30:00Z",
  "endsAt": "2027-01-16T04:30:00Z",
  "domainId": null
}
```

Response `201`: [Event object](#event-object). Errors: `400` (end not after start), `401`, `403`.

### PATCH /api/events/:id

**Who:** Admin; lead (their domain's events). A lead cannot make an event chapter-wide or move it to a domain they don't lead (`403`). Linked tasks keep their own domain and stay linked.

Request:

```json
{
  "title": "Winter Hackathon 2027",
  "description": "24-hour build event",
  "location": "Seminar hall",
  "startsAt": "2027-01-15T05:30:00Z",
  "endsAt": "2027-01-16T05:30:00Z",
  "domainId": 2
}
```

Response `200`: [Event object](#event-object). Errors: `400`, `401`, `403`, `404`.

### DELETE /api/events/:id

**Who:** Admin; lead (their domain's events). Linked tasks, transactions and reimbursements are kept and lose their event link (`eventId` becomes `null`). RSVPs and attendance records are deleted. Request body: none.

Response `200`:

```json
{ "message": "Event deleted" }
```

Errors: `401`, `403`, `404`.

### POST /api/events/:id/rsvp

**Who:** Logged in (own RSVP). One per user; posting again changes it.

Request:

```json
{ "type": "volunteer" }
```

Response `201` (new) or `200` (changed):

```json
{ "eventId": 5, "type": "volunteer" }
```

Errors: `400`, `401`, `404`.

### DELETE /api/events/:id/rsvp

**Who:** Logged in (own RSVP). Request body: none.

Response `200`:

```json
{ "message": "RSVP cancelled" }
```

Errors: `401`, `404`.

### GET /api/events/:id/rsvps

**Who:** Admin; lead (their domain's events). Request body: none.

Response `200`:

```json
{ "data": [{ "userId": 7, "name": "Asha Rao", "avatarUrl": null, "type": "volunteer" }] }
```

Errors: `401`, `403`, `404`.

### GET /api/events/:id/tasks

**Who:** Logged in (filtered by visibility). Request body: none.

Response `200`:

```json
{ "data": [] }
```

Each item in `data` is a [Task object](#task-object). Users with no domain get an empty list. Errors: `401`, `404`.

### GET /api/events/:id/attendance

**Who:** Admin; lead (their domain's events). Request body: none.

Response `200`:

```json
{ "data": [{ "userId": 7, "name": "Asha Rao", "status": "present" }] }
```

Errors: `401`, `403`, `404`.

### PUT /api/events/:id/attendance

**Who:** Admin; lead (their domain's events). Creates or updates the listed users. Users do not need an RSVP. The database stores `status` as a boolean `present` (`true` or `false`).

Request:

```json
{ "records": [{ "userId": 7, "status": "present" }] }
```

`status` is `present` or `absent`.

Response `200`:

```json
{ "data": [{ "userId": 7, "name": "Asha Rao", "status": "present" }] }
```

Errors: `400`, `401`, `403`, `404`.

### GET /api/users/:id/attendance

**Who:** That user; admin; lead of a domain the user belongs to. Request body: none.

Response `200`:

```json
{ "data": [{ "eventId": 5, "title": "Winter Hackathon", "status": "present" }] }
```

Errors: `401`, `403`, `404`.

---

## Finance

"Finance roles" means admin or treasurer.

### GET /api/finance/summary

**Who:** Logged in. Totals only, for all time. Request body: none.

Response `200`:

```json
{ "incomePaise": 2000000, "expensePaise": 150000, "balancePaise": 1850000 }
```

Errors: `401`.

### Transaction object

```json
{
  "id": 11,
  "type": "expense",
  "amountPaise": 150000,
  "category": "printing",
  "date": "2026-12-20",
  "description": "Posters",
  "eventId": 5,
  "reimbursementId": null
}
```

`type` is `income` or `expense`. `reimbursementId` is set only on expenses created by approving a reimbursement.

### GET /api/transactions?type=&category=&from=&to=&eventId=&page=&limit=

**Who:** Finance roles. Newest first. `from` and `to` are calendar dates (`YYYY-MM-DD`), both included. `incomePaise` and `expensePaise` are the totals of every matching transaction, not only this page. Request body: none.

Response `200`:

```json
{ "data": [], "page": 1, "limit": 20, "total": 0, "incomePaise": 0, "expensePaise": 0 }
```

Each item in `data` is a [Transaction object](#transaction-object). Errors: `400`, `401`, `403`.

### POST /api/transactions

**Who:** Finance roles. Required fields: `type`, `amountPaise` (above 0), `category` and `date`. `description` and `eventId` are optional.

Request:

```json
{
  "type": "expense",
  "amountPaise": 150000,
  "category": "printing",
  "date": "2026-12-20",
  "description": "Posters",
  "eventId": 5
}
```

Response `201`: [Transaction object](#transaction-object). Errors: `400`, `401`, `403`.

### PATCH /api/transactions/:id

**Who:** Finance roles. An expense created by approving a reimbursement cannot be edited (`400`); to correct a mistake, add a separate transaction.

Request:

```json
{
  "type": "expense",
  "amountPaise": 175000,
  "category": "printing",
  "date": "2026-12-20",
  "description": "Posters and banners",
  "eventId": 5
}
```

Response `200`: [Transaction object](#transaction-object). Errors: `400`, `401`, `403`, `404`.

### DELETE /api/transactions/:id

**Who:** Finance roles. An expense created by approving a reimbursement cannot be deleted (`400`). Request body: none.

Response `200`:

```json
{ "message": "Transaction deleted" }
```

Errors: `400`, `401`, `403`, `404`.

### GET /api/transactions/export.csv

**Who:** Finance roles. Accepts the same filters as the list, except `page` and `limit`: the file contains every matching transaction. Request body: none.

Response `200` (`text/csv`, with `Content-Disposition: attachment; filename="transactions.csv"`):

```csv
id,date,type,category,amountPaise,eventId
11,2026-12-20,expense,printing,150000,5
```

Values with commas, quotes or line breaks are quoted. Errors: `400` (invalid filter), `401`, `403`.

### GET /api/events/:id/budget

**Who:** Finance roles. `spentPaise` is the total of expenses linked to the event. `differencePaise` is the budget minus `spentPaise`, so a negative number means over budget. If no budget is set, `budgetPaise` and `differencePaise` are `null`. Request body: none.

Response `200`:

```json
{ "budgetPaise": 500000, "spentPaise": 150000, "differencePaise": 350000 }
```

Errors: `401`, `403`, `404`.

### PUT /api/events/:id/budget

**Who:** Finance roles. `budgetPaise` is 0 or more. Send `null` to remove the budget.

Request:

```json
{ "budgetPaise": 500000 }
```

Response `200`:

```json
{ "budgetPaise": 500000, "spentPaise": 150000, "differencePaise": 350000 }
```

Errors: `400`, `401`, `403`, `404`.

### Reimbursement object

```json
{
  "id": 3,
  "requestedBy": { "id": 7, "name": "Asha Rao", "avatarUrl": null },
  "amountPaise": 45000,
  "reason": "Stationery for workshop",
  "eventId": 5,
  "receiptUrl": "https://example.com/receipt.jpg",
  "status": "pending",
  "reviewNote": null,
  "transactionId": null,
  "createdAt": "2026-12-21T10:30:00Z"
}
```

`status` is `pending`, `approved`, `rejected` or `paid`.

### GET /api/reimbursements?status=&mine=

**Who:** Logged in. Finance roles see all (or their own with `mine=true`); others see only their own. Request body: none.

Response `200`:

```json
{ "data": [] }
```

Each item in `data` is a [Reimbursement object](#reimbursement-object). Errors: `400`, `401`.

### POST /api/reimbursements

**Who:** Logged in. Required fields: `amountPaise` (above 0) and `reason`. `eventId` and `receiptUrl` (an `http` or `https` link) are optional.

Request:

```json
{
  "amountPaise": 45000,
  "reason": "Stationery for workshop",
  "eventId": 5,
  "receiptUrl": "https://example.com/receipt.jpg"
}
```

Response `201`: [Reimbursement object](#reimbursement-object). Errors: `400`, `401`.

### PATCH /api/reimbursements/:id

**Who:** Finance roles. Approving your own request returns `403`. `status` is required and `note` is optional.

Request:

```json
{ "status": "approved", "note": "Receipt checked" }
```

Allowed changes: `pending` to `approved` or `rejected`, and `approved` to `paid`. Anything else returns `400`. Approving also creates the linked expense transaction, in the same database transaction. The expense uses the category `reimbursement`, the date of approval, the request's `reason` as its description, and the request's `amountPaise` and `eventId`. Rejecting or marking as paid creates no transaction.

Response `200`: [Reimbursement object](#reimbursement-object). Errors: `400`, `401`, `403`, `404`.

---

## Not covered yet

Dashboards and stats (#40, #42, #44), finance charts (#58), cross-domain tasks (#38), announcements (#60), notifications (#61), activity log (#62) and leaderboard (#63) will be added with their issues.

## To confirm before this draft is final

1. **Schema:** this contract matches the merged schema (#83): integer IDs, lowercase enums and money in paise. `amountPaise` and `budgetPaise` map to the schema's `amount` and `budget`.
2. **Attendance:** the API uses `status: "present" | "absent"`, while the schema stores a boolean `present`. The backend converts between them.
3. **Task visibility:** #26 says members see only their own tasks. The permission matrix says they see their domain's tasks (read-only). This draft follows the matrix.
4. **Chapter-wide events and task links:** this draft uses the matrix defaults for open questions Q3 and Q4.
5. **New choices made here:** register logs the user in, and passwords need at least 8 characters.
6. **Reimbursement expenses:** an expense created by approving a reimbursement cannot be edited or deleted on its own, and uses the category `reimbursement`.
7. **Domain filter on events:** `?domainId=` also returns chapter-wide events, so a domain calendar shows everything that affects its members.
