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

Response `200` (`text/csv`):

```csv
id,title,domain,status,priority,deadline
42,Design event poster,Web Dev,todo,medium,2027-01-10
```

Errors: `400` (invalid filter), `401`. Register this route before `/api/tasks/:id`.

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

**Who:** Logged in. Soonest first. Returns events that end at or after `from` and start at or before `to`, so an event that is happening now stays in the list. `from` defaults to now. `from` and `to` are ISO 8601 timestamps, like `startsAt`. Not paginated: use `from` and `to` to limit the range. Request body: none.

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
