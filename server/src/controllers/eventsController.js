import { prisma } from '../utils/prisma.js'
import { hasRole } from '../middleware/requireRole.js'

const MAX_INT = 2147483647

function parseId(value) {
  const num = Number(value)
  return Number.isInteger(num) && num >= 1 && num <= MAX_INT ? num : null
}

function parseIsoDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function parseOptionalText(value) {
  if (value === undefined || value === null) return { value: null }
  if (typeof value !== 'string') return { error: 'Must be a string or null' }
  return { value: value.trim() }
}

function eventInclude(userId) {
  return { rsvps: { where: { userId }, select: { userId: true, type: true } } }
}

function formatEvent(event, userId) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    location: event.location,
    startsAt: event.startsAt.toISOString(),
    endsAt: event.endsAt.toISOString(),
    domainId: event.domainId,
    myRsvp: event.rsvps?.find((r) => r.userId === userId)?.type ?? null,
  }
}

async function resolveDomain(domainId) {
  if (domainId === null) return { id: null }
  const id = parseId(domainId)
  if (!id) return { error: 'Invalid domainId' }
  const domain = await prisma.domain.findUnique({ where: { id }, select: { id: true } })
  return domain ? { id } : { error: 'Domain not found' }
}

export async function listEvents(req, res, next) {
  try {
    const { from, to, domainId } = req.query
    const userId = req.user.userId
    const fromDate = from === undefined || from === '' ? new Date() : parseIsoDate(from)
    if (!fromDate) return res.status(400).json({ error: 'Invalid "from" timestamp' })

    const where = { endsAt: { gte: fromDate } }
    if (to !== undefined && to !== '') {
      const toDate = parseIsoDate(to)
      if (!toDate) return res.status(400).json({ error: 'Invalid "to" timestamp' })
      where.startsAt = { lte: toDate }
    }
    if (domainId !== undefined && domainId !== '') {
      const parsedDomainId = parseId(domainId)
      if (!parsedDomainId) return res.status(400).json({ error: 'Invalid domainId' })
      where.OR = [{ domainId: parsedDomainId }, { domainId: null }]
    }

    const events = await prisma.event.findMany({
      where,
      orderBy: { startsAt: 'asc' },
      include: eventInclude(userId),
    })
    return res.status(200).json({ data: events.map((e) => formatEvent(e, userId)) })
  } catch (error) {
    return next(error)
  }
}

export async function getEvent(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ error: 'Event not found' })
    const userId = req.user.userId
    const event = await prisma.event.findUnique({ where: { id }, include: eventInclude(userId) })
    if (!event) return res.status(404).json({ error: 'Event not found' })
    return res.status(200).json(formatEvent(event, userId))
  } catch (error) {
    return next(error)
  }
}

export async function createEvent(req, res, next) {
  try {
    const { title, description, location, startsAt, endsAt, domainId } = req.body ?? {}
    const userId = req.user.userId
    const trimmedTitle = typeof title === 'string' ? title.trim() : ''
    const startDate = parseIsoDate(startsAt)
    const endDate = parseIsoDate(endsAt)
    const descResult = parseOptionalText(description)
    const locResult = parseOptionalText(location)

    const fields = {}
    if (!trimmedTitle) fields.title = 'Title is required'
    if (!startDate) fields.startsAt = 'Valid startsAt timestamp is required'
    if (!endDate) fields.endsAt = 'Valid endsAt timestamp is required'
    if (descResult.error) fields.description = descResult.error
    if (locResult.error) fields.location = locResult.error
    if (Object.keys(fields).length > 0)
      return res.status(400).json({ error: 'Validation failed', fields })
    if (endDate <= startDate) {
      return res
        .status(400)
        .json({
          error: 'Validation failed',
          fields: { endsAt: 'End time must be after start time' },
        })
    }

    const resolved = await resolveDomain(domainId ?? null)
    if (resolved.error) return res.status(400).json({ error: resolved.error })

    const event = await prisma.event.create({
      data: {
        title: trimmedTitle,
        description: descResult.value,
        location: locResult.value,
        startsAt: startDate,
        endsAt: endDate,
        domainId: resolved.id,
        createdById: userId,
      },
      include: eventInclude(userId),
    })
    return res.status(201).json(formatEvent(event, userId))
  } catch (error) {
    return next(error)
  }
}

export async function updateEvent(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ error: 'Event not found' })
    const existing = await prisma.event.findUnique({
      where: { id },
      select: { id: true, startsAt: true, endsAt: true, domainId: true },
    })
    if (!existing) return res.status(404).json({ error: 'Event not found' })

    const { title, description, location, startsAt, endsAt, domainId } = req.body ?? {}
    const data = {}

    if (title !== undefined) {
      const trimmedTitle = typeof title === 'string' ? title.trim() : ''
      if (!trimmedTitle)
        return res
          .status(400)
          .json({ error: 'Validation failed', fields: { title: 'Title is required' } })
      data.title = trimmedTitle
    }
    if (description !== undefined) {
      const descResult = parseOptionalText(description)
      if (descResult.error)
        return res
          .status(400)
          .json({ error: 'Validation failed', fields: { description: descResult.error } })
      data.description = descResult.value
    }
    if (location !== undefined) {
      const locResult = parseOptionalText(location)
      if (locResult.error)
        return res
          .status(400)
          .json({ error: 'Validation failed', fields: { location: locResult.error } })
      data.location = locResult.value
    }

    const nextStart = startsAt !== undefined ? parseIsoDate(startsAt) : existing.startsAt
    const nextEnd = endsAt !== undefined ? parseIsoDate(endsAt) : existing.endsAt
    if (!nextStart || !nextEnd) return res.status(400).json({ error: 'Invalid timestamp format' })
    if (nextEnd <= nextStart) {
      return res
        .status(400)
        .json({
          error: 'Validation failed',
          fields: { endsAt: 'End time must be after start time' },
        })
    }
    if (startsAt !== undefined) data.startsAt = nextStart
    if (endsAt !== undefined) data.endsAt = nextEnd

    if (domainId !== undefined) {
      const resolved = await resolveDomain(domainId)
      if (resolved.error) return res.status(400).json({ error: resolved.error })
      if (!hasRole(req.user, 'lead', resolved.id)) {
        return res.status(403).json({ error: 'You do not have permission to do this' })
      }
      data.domainId = resolved.id
    }

    const userId = req.user.userId
    const updated = await prisma.event.update({
      where: { id },
      data,
      include: eventInclude(userId),
    })
    return res.status(200).json(formatEvent(updated, userId))
  } catch (error) {
    return next(error)
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ error: 'Event not found' })
    await prisma.event.delete({ where: { id } })
    return res.status(200).json({ message: 'Event deleted' })
  } catch (error) {
    if (error?.code === 'P2025') return res.status(404).json({ error: 'Event not found' })
    return next(error)
  }
}
