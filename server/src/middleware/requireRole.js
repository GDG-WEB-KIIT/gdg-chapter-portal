import { prisma } from '../utils/prisma.js'

const CHAPTER_ROLES = ['super_admin', 'treasurer']
const DOMAIN_ROLES = ['lead', 'member']

// The permission check itself, kept free of Express so it is easy to test (#67).
// `user` needs chapterRoles and memberships ({ domainId, role }).
// See docs/roles-and-permissions.md for the rules.
export function hasRole(user, role, domainId) {
  if (user.chapterRoles.includes('super_admin')) {
    return true
  }

  // Treasurer only passes treasurer checks, never lead or member ones
  if (CHAPTER_ROLES.includes(role)) {
    return user.chapterRoles.includes(role)
  }

  const membership = user.memberships.find((m) => m.domainId === domainId)
  if (!membership) {
    return false
  }

  // A lead of a domain can also do everything a member of it can
  return role === 'member' || membership.role === 'lead'
}

// Checks that the logged-in user has `role`. Use it after requireAuth.
//
// For 'lead' and 'member', pass domainFrom: a function that returns the id of
// the domain the request is about. Return undefined if the resource does not
// exist (404), or null if it is chapter-wide (only super admin passes).
// It can be async when the domain has to be looked up.
//
//   router.get('/transactions', requireAuth, requireRole('treasurer'), listTransactions)
//
//   router.patch(
//     '/tasks/:id',
//     requireAuth,
//     requireRole('lead', {
//       domainFrom: async (req) => {
//         const id = Number(req.params.id)
//         // Prisma throws on NaN and on ids too big for an Int column,
//         // which would turn /tasks/abc or /tasks/99999999999 into a 500
//         if (!Number.isInteger(id) || id > 2147483647) return undefined
//         const task = await prisma.task.findUnique({ where: { id } })
//         return task?.domainId
//       },
//     }),
//     updateTask,
//   )
//
// Super admin passes every check. Checks are done in the order the API
// contract asks for: 401 (no user), 404 (no such resource), then 403.
// The loaded roles are added to req.user, so handlers don't have to query them again.
export function requireRole(role, { domainFrom } = {}) {
  // Fail when the route is set up, not on the first request
  if (!CHAPTER_ROLES.includes(role) && !DOMAIN_ROLES.includes(role)) {
    throw new Error(`requireRole: unknown role "${role}"`)
  }
  if (DOMAIN_ROLES.includes(role) && !domainFrom) {
    throw new Error(`requireRole: "${role}" checks need a domainFrom option`)
  }

  return async (req, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.userId },
        select: {
          chapterRoles: true,
          memberships: { select: { domainId: true, role: true } },
        },
      })

      // The account was deleted after the token was issued
      if (!user) {
        return res.status(401).json({ error: 'Authentication required' })
      }

      req.user = { ...req.user, ...user }

      let domainId
      if (domainFrom) {
        const value = await domainFrom(req)
        // Route params are strings, memberships store numbers
        domainId = typeof value === 'string' ? Number(value) : value

        // null means chapter-wide: it exists, but no domain role covers it
        if (domainId !== null && (!Number.isSafeInteger(domainId) || domainId < 1)) {
          return res.status(404).json({ error: 'Not found' })
        }
      }

      if (!hasRole(user, role, domainId)) {
        return res.status(403).json({ error: 'You do not have permission to do this' })
      }

      return next()
    } catch (error) {
      return next(error)
    }
  }
}
