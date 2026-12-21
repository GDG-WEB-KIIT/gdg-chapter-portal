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

**Who:** Logged in. Returns active domains only. Request body: none.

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

**Who:** Admin

Request:

```json
{ "name": "Web Development", "description": "Websites and web apps" }
```

Response `200`: [Domain object](#domain-object). Errors: `400`, `401`, `403`, `404`.

### PATCH /api/domains/:id/archive

**Who:** Admin. Hides the domain and keeps its tasks. Request body: none.

Response `200`: [Domain object](#domain-object) with `"archived": true`. Errors: `401`, `403`, `404`.

---

## Memberships

### GET /api/domains/:id/members

**Who:** Admin; lead or member of this domain. Request body: none.

Response `200`:

```json
{ "data": [{ "userId": 7, "name": "Asha Rao", "avatarUrl": null, "role": "member" }] }
```

Admin also gets `email`. Members get only `userId`, `name` and `avatarUrl`. Errors: `401`, `403`, `404`.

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

