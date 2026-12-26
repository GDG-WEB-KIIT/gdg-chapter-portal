# Role-based wireframes

**Figma file:** https://www.figma.com/design/ZZhPyPQWDfSXiX86nfO8SH/GDG-Portal-Design
**Figma page:** `Role wireframes`

## Screens

1. Login
2. Member dashboard
3. Domain Lead dashboard
4. Super Admin dashboard

## Navigation and information architecture

| Screen | Sidebar / navigation | Main information shown |
|---|---|---|
| Login | No dashboard sidebar | Email, password, Sign in, Sign in with Google, forgot password |
| Member | Overview, My tasks, Deadlines, Events, My profile, Finance summary | Task statistics, assigned-task list, upcoming deadlines, events, read-only finance totals |
| Domain Lead | Overview, My tasks, Domain tasks, Team members, Review queue, Deadlines, Events, Reports, My profile, Finance summary | Personal member items, domain task statistics, task tracker, review queue, team overview, deadlines, read-only finance totals |
| Super Admin | Overview, Members, Domains, All tasks, Events, Finance, Settings | Member/domain/task/approval statistics, cross-domain task table (task creator shown as **Created by**), finance summary, admin activity |

## Roles and navigation behavior

- Roles are assigned per domain. A person may be a Member in one domain and a Domain Lead in another.
- The application uses one shared sidebar. It shows the union of navigation links permitted by the user's memberships and chapter-wide roles; users do not enter separate role-specific applications.
- A Domain Lead continues to see their own member-level items, including **My tasks**, **Deadlines**, **Events**, and **My profile**, alongside lead tools.
- A Domain Lead who leads more than one domain can switch the active domain from the Domain Lead dashboard. The switcher changes the domain context for domain-scoped information and actions.
- Super Admin and other chapter-wide permissions are additive to domain memberships.

## Finance visibility

The roles-and-permissions specification defines a read-only finance summary for everyone. Member and Domain Lead views show totals only: **income, expense, and balance**. They do not expose the transaction ledger, detailed charts, budget editing, or finance write actions. Full finance management remains limited to the authorized finance roles.

## Design notes

- These are low-fidelity wireframes for structure and information architecture, not final production UI.
- Sample metric values and table rows are illustrative placeholders, not live portal data.
- In the Super Admin recent-administration-activity list, the example label is **Event updated**. It describes an event update and does not imply an event-approval workflow or event status.
- In the Super Admin cross-domain task table, **Created by** identifies the task creator; it does not represent the task's assignees.
- Login uses a **Sign in with Google** button as well as email/password sign-in. There is no Remember me control; the application session remains active for seven days according to the login requirements.

## Source of truth

The detailed permission boundaries are defined in `docs/roles-and-permissions.md`. These wireframes communicate navigation and information hierarchy; they do not replace server-side authorization.
