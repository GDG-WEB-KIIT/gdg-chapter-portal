# Roles and permissions

This document is the authoritative access-control specification for the GDG Chapter Ops Portal. It defines who can perform which actions across every module and serves as the direct reference for:

- **RBAC middleware** (issue #18) — server-side role and domain checks on every API route.
- **Role-based navigation** (issue #19) — showing each user only the sidebar links and controls they can use.
- **Permission tests** (issue #67) — automated route-by-role verification covering `2xx`, `401`, and `403` responses.

## Roles

| Role                           | Summary                                                                                                                                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Super Admin / Chapter Lead** | Sees everything: all domains, tasks, finances, events, and audit logs. Creates domains, assigns chapter-wide roles and domain leads, and manages users.                                        |
| **Domain Lead**                | Creates and assigns tasks within their own domain(s), reviews and approves submissions, manages domain events and announcements, and views their domain's progress and members.                |
| **Member**                     | Works on assigned tasks, updates task status up to **In Review**, comments on visible tasks, views events and RSVPs, views their own profile and progress, and submits reimbursement requests. |
| **Treasurer** (optional)       | Manages chapter finances (ledger, event budgets, reimbursements, finance charts, and CSV exports) without non-finance admin rights.                                                            |

## Roles are per domain

A user can belong to several domains with a **different role in each**. For example: Member in Web Dev, Lead in Cloud.

So the role is **not** a single column on `users`. It lives in a separate `memberships` table:

```
memberships (user_id, domain_id, role)
```

Super Admin and Treasurer are chapter-wide roles, not tied to one domain. Issue #8 decides how chapter-wide roles are stored in the database.

Domains (Web Dev, Cloud, AI/ML, App Dev, Flutter, ...) are created dynamically by the Super Admin inside the app. **Never hardcode domain names.**

## Legend and scope definitions

Every cell in the permission tables below describes the access granted by **that role alone** (baseline logged-in user plus that single role), using these labels:

| Label              | Meaning                                                                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Yes**            | Allowed chapter-wide across all domains and records (subject to normal input and workflow validation).                                                                                                      |
| **No**             | Access denied (`403 Forbidden`). Any action not explicitly allowed defaults to **No**.                                                                                                                      |
| **Own domain**     | Allowed only for resources belonging to a domain where the user holds the required role (Lead for Lead actions; Member for domain-scoped Member views). Acting on any other domain returns `403 Forbidden`. |
| **Own / Assigned** | Allowed only for records owned by the user (own profile, own comments, own RSVPs, own notifications, own reimbursements) or tasks assigned to the user.                                                     |
| **Read-only**      | Allowed to view only (no create, edit, or delete), typically limited to non-sensitive summary data (e.g., finance totals) or immutable records (e.g., audit logs, computed leaderboard).                    |

Cells may include a short qualifier in parentheses—such as `(totals only)`, `(domain members only)`, or `(see Q1)`—when an extra condition or open review question applies.

## Core enforcement rules

1. **Default-deny:** If an action is not explicitly allowed in this matrix for a role and scope, access is denied (**No**). Middleware must check for an explicit grant rather than blocking a list of forbidden roles.
2. **API is the source of truth:** Hiding sidebar items, routes, or action buttons in the frontend (issue #19) is for usability only, **not** security. Every API route must enforce authentication, role, and domain/ownership scope on the server (issue #18). Visiting a hidden frontend route directly shows a "Not authorized" screen, and direct API calls without permission return `403`.
3. **HTTP status codes:**
   - **`401 Unauthorized`** — The user is not logged in, or their session cookie / JWT is missing, invalid, or expired.
   - **`403 Forbidden`** — The user is logged in, but lacks the required role, domain membership, or resource ownership for the requested action.
   - _(Note: Once authorization passes, invalid input or forbidden state transitions—such as moving a task directly `To Do → Done` or posting an empty comment—return `400 Bad Request`.)_
4. **Multi-domain and multi-role union:**
   - Domain roles are checked **against the target resource's domain**. A user who is **Domain Lead** in Domain A and **Member** in Domain B has Lead permissions **only** in Domain A; attempting a Lead action in Domain B (such as creating a task or approving a task to **Done**) returns `403 Forbidden`.
   - Chapter-wide roles (**Super Admin**, **Treasurer**) combine **additively** (union) with any domain memberships the user holds. For example, a user who is both **Treasurer** and **Domain Lead** in Domain A can manage chapter finances **and** perform Lead actions in Domain A, while still receiving `403` for Lead actions in Domain B.
   - In the UI (issue #19), navigation shows the union of sections allowed by all of a user's roles, while domain pickers (such as task creation in issue #27) list only the domains where the user has permission for that action.
5. **Treasurer isolation:** The **Treasurer** role grants finance permissions **only** (plus baseline logged-in access). A Treasurer cannot access non-finance admin features—such as domain management, user/role management, audit logs, or managing tasks/events in a domain—unless they separately hold another role (e.g., Domain Lead or Super Admin).
6. **Unassigned / newly registered users (0 domain memberships):** Users who have just registered (via email or Google Sign-In) and have not yet been added to any domain or chapter-wide role have baseline logged-in access only:
   - **Allowed:** View and edit their **own** profile (#24); list active domains (#20); view their own member dashboard (#39, empty state) and own progress (#44); view events list/calendar/details (#46, #47), RSVP / volunteer / cancel own RSVP (#48, #49), and view their own attendance (#51); view the read-only finance summary (totals only, #53); submit and view their own reimbursement requests (#56, #57); view chapter-wide announcements (#60); view and mark their own notifications read (#61); view the read-only contribution leaderboard (#63).
   - **Denied:** Any domain-scoped create, edit, delete, assign, or approve action (tasks, domain memberships, domain stats, domain announcements, event management, attendance marking) and any admin or full-finance action. Task list queries return an empty list, and accessing an unowned resource directly returns `403 Forbidden`.

## Permission matrix

### Module 1: Domains and Users

Covers domain CRUD (#20, #21), memberships (#22), user management (#23), and user profiles (#24).

| Action                                                                  | Super Admin    | Domain Lead                   | Member         | Treasurer      |
| ----------------------------------------------------------------------- | -------------- | ----------------------------- | -------------- | -------------- |
| List active domains (#20)                                               | Yes            | Yes                           | Yes            | Yes            |
| Create a domain (#20, #21)                                              | Yes            | No                            | No             | No             |
| Edit a domain (#20, #21)                                                | Yes            | No                            | No             | No             |
| Archive a domain (soft-hide; preserves tasks) (#20, #21)                | Yes            | No                            | No             | No             |
| List and search all chapter users (#23)                                 | Yes            | No                            | No             | No             |
| List members of a domain (#22, #27, #41)                                | Yes            | Own domain (Read-only)        | No             | No             |
| Assign or change chapter-wide roles (Super Admin, Treasurer) (#22, #23) | Yes            | No                            | No             | No             |
| Assign, change, or remove Domain Leads (#22, #23)                       | Yes            | No                            | No             | No             |
| Add a Member to a domain (#22, #23)                                     | Yes            | Own domain (Member role only) | No             | No             |
| Remove a Member from a domain (#22, #23)                                | Yes            | No (see Q2)                   | No             | No             |
| View own profile (name, email, avatar, memberships) (#24)               | Own / Assigned | Own / Assigned                | Own / Assigned | Own / Assigned |
| Edit own profile (name, avatar URL — cannot change roles) (#24)         | Own / Assigned | Own / Assigned                | Own / Assigned | Own / Assigned |
| Edit another user's profile (#24)                                       | No             | No                            | No             | No             |

_Notes:_

- Role and membership changes are recorded in `activity_logs` (#22, #62).
- Super Admin manages users' domains and roles via memberships (#22, #23), not users' personal profile fields (#24).

### Module 2: Tasks

Covers task CRUD (#26, #27), assignees (#28), "My Tasks" (#29), status workflow (#30–#32), comments (#33, #34), links/attachments (#35), search/filters (#36), cross-domain tasks (#38), and task CSV export (#59).

| Action                                                                           | Super Admin    | Domain Lead                       | Member                         | Treasurer |
| -------------------------------------------------------------------------------- | -------------- | --------------------------------- | ------------------------------ | --------- |
| View tasks (list, detail, search, filters) (#26, #29, #36)                       | Yes            | Own domain                        | Own / Assigned (see Q1)        | No        |
| Create a task (#26, #27)                                                         | Yes            | Own domain                        | No                             | No        |
| Edit task details (title, description, priority, deadline, domain) (#26)         | Yes            | Own domain                        | No                             | No        |
| Delete a task (#26)                                                              | Yes            | Own domain                        | No                             | No        |
| Assign or reassign task assignees (domain members only) (#27, #28)               | Yes            | Own domain (domain members only)  | No                             | No        |
| Move task status: `To Do → In Progress → In Review` (#30, #31, #32)              | Yes            | Own domain                        | Own / Assigned                 | No        |
| Approve task (`In Review → Done`) or reject (`In Review → In Progress`) (#30–32) | Yes            | Own domain                        | No                             | No        |
| View task comments (#33, #34)                                                    | Yes            | Own domain                        | Own / Assigned (visible tasks) | No        |
| Add a comment to a task (#33, #34)                                               | Yes            | Own domain                        | Own / Assigned (visible tasks) | No        |
| Delete own task comment (#33, #34)                                               | Own / Assigned | Own / Assigned                    | Own / Assigned (own comments)  | No        |
| Delete any task comment (#34)                                                    | Yes            | Own domain                        | No                             | No        |
| Add or remove task links and attachments (#35)                                   | Yes            | Own domain                        | No (see Q4)                    | No        |
| View cross-domain tasks (#38)                                                    | Yes            | Own domain (any linked domain)    | Own / Assigned                 | No        |
| Create, edit, or approve cross-domain tasks (#38)                                | Yes            | Own domain (finalized in #38; Q5) | No                             | No        |
| Export tasks as CSV (#59)                                                        | Yes            | Own domain                        | Own / Assigned (visible tasks) | No        |

_Notes:_

- Only members of a task's domain can be assigned to that task (#27, #28), and a Domain Lead cannot move a task into a domain they do not lead.
- Only a Domain Lead of the task's domain or a Super Admin can move a task to **Done** or reject it back to **In Progress** (#30). Status changes are recorded in `activity_logs` (#30, #62).
- Cross-domain task mechanics and multi-lead approval rules are finalized in issue #38 and documented in `docs/decisions.md`.

### Module 3: Dashboards and Progress

Covers member dashboard (#39), domain stats and Domain Lead dashboard (#40, #41), society-wide stats and Super Admin dashboard (#42, #43), and per-member progress (#44).

| Action                                                              | Super Admin    | Domain Lead                       | Member         | Treasurer      |
| ------------------------------------------------------------------- | -------------- | --------------------------------- | -------------- | -------------- |
| View member dashboard (own tasks, deadlines, upcoming events) (#39) | Own / Assigned | Own / Assigned                    | Own / Assigned | Own / Assigned |
| View domain stats API and Domain Lead dashboard (#40, #41)          | Yes            | Own domain                        | No             | No             |
| View society-wide stats API and Super Admin dashboard (#42, #43)    | Yes            | No                                | No             | No             |
| View per-member progress (tasks done over time, on-time rate) (#44) | Yes            | Own domain (domain members & own) | Own / Assigned | Own / Assigned |

### Module 4: Events

Covers event CRUD (#46), list and calendar views (#47), RSVP / volunteer sign-up and attendee lists (#48, #49), linked event tasks (#50), and attendance marking (#51).

| Action                                                                     | Super Admin    | Domain Lead                             | Member                                  | Treasurer                 |
| -------------------------------------------------------------------------- | -------------- | --------------------------------------- | --------------------------------------- | ------------------------- |
| View events list, calendar, and event details (#46, #47, #48)              | Yes            | Yes                                     | Yes                                     | Yes                       |
| View tasks linked to an event (#50)                                        | Yes            | Own domain (follows task rules)         | Own / Assigned (follows task rules; Q1) | No                        |
| Create an event (#46)                                                      | Yes            | Own domain (domain events only; see Q3) | No                                      | No                        |
| Edit or delete an event (#46)                                              | Yes            | Own domain (domain events only; see Q3) | No                                      | No                        |
| Link or unlink tasks to an event (#50)                                     | Yes            | Own domain                              | No                                      | No                        |
| RSVP, sign up to volunteer, or cancel own RSVP (#48, #49)                  | Own / Assigned | Own / Assigned                          | Own / Assigned                          | Own / Assigned            |
| View full event attendee / RSVP list (#48, #49)                            | Yes            | Own domain (domain events; see Q3)      | No (own RSVP status only)               | No (own RSVP status only) |
| Mark event attendance (present / absent; no self-marking by members) (#51) | Yes            | Own domain (domain events; see Q3)      | No                                      | No                        |
| View attendance records for an event (#51)                                 | Yes            | Own domain (domain events; see Q3)      | No                                      | No                        |
| View attendance records for a user (#51)                                   | Yes            | Own domain (domain members & own)       | Own / Assigned                          | Own / Assigned            |

_Notes:_

- Members can never mark their own attendance (#51).
- Permissions for viewing and linking event tasks follow the task permission rules from Module 2 (#26, #50).

### Module 5: Finance

Covers transactions (#52), finance access control (#53), ledger UI (#54), event budget vs. actual (#55), reimbursement requests and approvals (#56, #57), finance charts (#58), and finance CSV export (#59).

| Action                                                                                         | Super Admin    | Domain Lead    | Member         | Treasurer      |
| ---------------------------------------------------------------------------------------------- | -------------- | -------------- | -------------- | -------------- |
| View read-only finance summary (totals only: income, expense, balance) (#53)                   | Read-only      | Read-only      | Read-only      | Read-only      |
| View full transaction ledger, finance charts, and event budget vs. actual (#52, #54, #55, #58) | Yes            | No             | No             | Yes            |
| Create, edit, or delete transactions (#52, #53, #54)                                           | Yes            | No             | No             | Yes            |
| Set or edit event budget amounts (#55)                                                         | Yes            | No             | No             | Yes            |
| Export finance transactions as CSV (#59)                                                       | Yes            | No             | No             | Yes            |
| Submit a reimbursement request and view own requests (#56, #57)                                | Own / Assigned | Own / Assigned | Own / Assigned | Own / Assigned |
| View all reimbursement requests (#56, #57)                                                     | Yes            | No             | No             | Yes            |
| Approve, reject, or mark reimbursement requests as paid (#56, #57)                             | Yes (see Q6)   | No             | No             | Yes (see Q6)   |

_Notes:_

- All transaction and reimbursement-admin endpoints must return `403 Forbidden` for anyone who is neither Super Admin nor Treasurer (#53).
- Every finance write (transaction changes and reimbursement approvals/rejections/payouts) is recorded in `activity_logs` (#53, #62).
- Approving a reimbursement atomically creates a linked expense transaction and cannot be performed twice on the same request (#56).

### Module 6: Extras

Covers announcements (#60), in-app notifications (#61), activity/audit logs (#62), and contribution leaderboard (#63).

| Action                                                       | Super Admin                      | Domain Lead                             | Member                                  | Treasurer                     |
| ------------------------------------------------------------ | -------------------------------- | --------------------------------------- | --------------------------------------- | ----------------------------- |
| View announcements (#60)                                     | Yes (chapter-wide + all domains) | Own domain (chapter-wide + own domains) | Own domain (chapter-wide + own domains) | Read-only (chapter-wide only) |
| Post chapter-wide announcements (#60)                        | Yes                              | No                                      | No                                      | No                            |
| Post domain announcements (#60)                              | Yes                              | Own domain                              | No                                      | No                            |
| Edit or delete own announcements (#60)                       | Own / Assigned                   | Own / Assigned (own domain posts)       | No                                      | No                            |
| Edit or delete any announcement (#60)                        | Yes                              | No                                      | No                                      | No                            |
| View and mark own notifications as read (#61)                | Own / Assigned                   | Own / Assigned                          | Own / Assigned                          | Own / Assigned                |
| View activity / audit logs (#62)                             | Read-only                        | No                                      | No                                      | No (see Q6)                   |
| Edit or delete activity / audit logs (#62)                   | No                               | No                                      | No                                      | No                            |
| View contribution leaderboard (overall and per domain) (#63) | Read-only                        | Read-only                               | Read-only                               | Read-only                     |
| Manually edit contribution scores (#63)                      | No                               | No                                      | No                                      | No                            |

_Notes:_

- Activity / audit logs are strictly **append-only** — no role (including Super Admin) can edit or delete logs through the API (#62).
- Contribution scores are **computed** from completed tasks, on-time completions, and event attendance — no role can edit scores manually (#63).
- Notifications are strictly private to each user (`Own / Assigned`).

## Open questions for team lead and mentor review

During review of the backlog (`scripts/issues.json`), the following ambiguities were resolved with the safer **default-deny** choice above. Please confirm or adjust each one on this PR before issue #18 is implemented:

1. **Q1 — Member task visibility (#26 vs. #32):** Issue #26 states `GET /api/tasks` returns _"own tasks for members, domain tasks for leads, all for super admin"_, whereas issue #32 states _"Leads and members see their domain's tasks as a board."_
   - **Current default:** `Own / Assigned` (Members see only tasks assigned to them, including on the Kanban board, linked event tasks in #50, comments in #34, and CSV export in #59).
   - **Please confirm:** Should Members see **only assigned tasks**, or should they have **read-only visibility** of all tasks in their own domain(s) (while status updates stay limited to assigned tasks)?
2. **Q2 — Domain Lead removing Members in their own domain (#22 vs. #23):** Issue #22 says _"leads can add members to their own domain (per the matrix)"_, and issue #23 limits the User Management page to Super Admin. Neither issue states whether a Domain Lead may also **remove** a Member from their domain.
   - **Current default:** Domain Leads can **add** Members to their own domain, while **removing** a membership is Super Admin-only.
   - **Please confirm:** Should Domain Leads be able to both **add and remove** Members (never Leads) in their own domain? Also, when adding a Member, should Leads look up a user by exact email rather than browsing the full user directory?
3. **Q3 — Chapter-wide events without a domain (#46, #49, #51):** Issue #46 makes `domain` optional on events and scopes Leads _"for their domain's events"_.
   - **Current default:** Events without a domain (chapter-wide events) can only be created, edited, deleted, have their full RSVP list viewed, or have attendance marked by a **Super Admin**.
   - **Please confirm:** Should chapter-wide events remain Super Admin-only, or should Domain Leads also be allowed to view RSVPs and/or mark attendance for chapter-wide events?
4. **Q4 — Assignees adding links/attachments on tasks (#35):** Issue #35 states _"Users who can edit a task can add and remove links (URL + label)"_ (Leads and Super Admin).
   - **Current default:** `No` for Members; Members can still share PR/doc links in task comments (#34).
   - **Please confirm:** Should link attachments remain Lead/Admin-only, or should assigned Members also be allowed to add/remove their own submission links on assigned tasks?
5. **Q5 — Cross-domain task management (#38):** Issue #38 defers the multi-domain schema and permission design to a dedicated note in `docs/decisions.md`.
   - **Please confirm (for #38):** Whether creating a cross-domain task requires Super Admin (or any Lead of one linked domain) and whether approving it to **Done** requires **any** linked Domain Lead or **all** linked Domain Leads.
6. **Q6 — Reimbursement self-approval (#56) and Treasurer audit-log access (#62):**
   - **Please confirm:** (a) Should the API block a Super Admin or Treasurer from approving their **own** reimbursement request? (b) Confirm that `GET /api/activity` (#62) remains Super Admin-only and does not need a finance-filtered view for Treasurer.
