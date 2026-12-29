import { Router } from 'express'
import { prisma } from '../utils/prisma.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { requireRole } from '../middleware/requireRole.js'
import {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
} from '../controllers/eventsController.js'

const router = Router()
const MAX_INT = 2147483647

async function eventDomainFrom(req) {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1 || id > MAX_INT) return undefined
  const event = await prisma.event.findUnique({ where: { id }, select: { domainId: true } })
  return event ? event.domainId : undefined
}

function bodyDomainFrom(req) {
  // An invalid id counts as null here: only super admin passes, then createEvent returns 400
  const id = Number(req.body?.domainId)
  return Number.isInteger(id) && id >= 1 && id <= MAX_INT ? id : null
}

router.get('/', requireAuth, listEvents)
router.get('/:id', requireAuth, getEvent)
router.post('/', requireAuth, requireRole('lead', { domainFrom: bodyDomainFrom }), createEvent)
router.patch('/:id', requireAuth, requireRole('lead', { domainFrom: eventDomainFrom }), updateEvent)
router.delete(
  '/:id',
  requireAuth,
  requireRole('lead', { domainFrom: eventDomainFrom }),
  deleteEvent,
)

export default router
