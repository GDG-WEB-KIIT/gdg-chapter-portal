import {
  TOKEN_COOKIE_NAME,
  comparePassword,
  getAuthCookieOptions,
  hashPassword,
  signAuthToken,
} from '../utils/auth.js'
import { prisma } from '../utils/prisma.js'

const MIN_PASSWORD_LENGTH = 8
// bcrypt silently ignores everything after the first 72 bytes
const MAX_PASSWORD_BYTES = 72
// A basic shape check only: no pattern can prove that an address really exists
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/
// Loads what toPublicUser needs to build the memberships list
const withMemberships = { memberships: { include: { domain: true } } }

// Compared against when there is no real hash, so that a login for an unknown
// email takes about as long as one with a wrong password.
const dummyHashPromise = hashPassword('dummy-password-for-timing')

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

function isTooLong(password) {
  return Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES
}

// List the safe fields explicitly, so passwordHash can never leak into a response
function toPublicUser({ id, name, email, avatarUrl, chapterRoles, memberships }) {
  return {
    id,
    name,
    email,
    avatarUrl,
    chapterRoles,
    memberships: memberships.map(({ domainId, domain, role }) => ({
      domainId,
      domainName: domain.name,
      role,
    })),
  }
}

function sendAuthResponse(res, status, user) {
  const token = signAuthToken({ userId: user.id })
  res.cookie(TOKEN_COOKIE_NAME, token, getAuthCookieOptions())
  return res.status(status).json(toPublicUser(user))
}

export async function register(req, res, next) {
  // req.body is undefined when the request has no JSON body
  const { name, email, password } = req.body ?? {}
  const trimmedName = typeof name === 'string' ? name.trim() : ''
  const normalizedEmail = normalizeEmail(email)

  if (!trimmedName || !normalizedEmail) {
    return res.status(400).json({ error: 'Name and email are required' })
  }

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Enter a valid email address' })
  }

  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return res
      .status(400)
      .json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` })
  }

  if (isTooLong(password)) {
    return res.status(400).json({ error: `Password must be at most ${MAX_PASSWORD_BYTES} bytes` })
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } })
    if (existingUser) {
      return res.status(400).json({ error: 'Email is already registered' })
    }

    const passwordHash = await hashPassword(password)
    const user = await prisma.user.create({
      data: { name: trimmedName, email: normalizedEmail, passwordHash },
      include: withMemberships,
    })

    return sendAuthResponse(res, 201, user)
  } catch (error) {
    // Unique constraint: another request registered this email after our check
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Email is already registered' })
    }
    return next(error)
  }
}

export async function login(req, res, next) {
  const { email, password } = req.body ?? {}
  const normalizedEmail = normalizeEmail(email)

  if (!normalizedEmail || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: withMemberships,
    })

    // passwordHash is null for Google-only accounts
    const passwordHash = user?.passwordHash ?? (await dummyHashPromise)
    const passwordMatches = await comparePassword(password, passwordHash)

    if (!user?.passwordHash || !passwordMatches || isTooLong(password)) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    return sendAuthResponse(res, 200, user)
  } catch (error) {
    return next(error)
  }
}

export function logout(req, res) {
  // Same options as when the cookie was set, so the browser matches and removes it
  res.clearCookie(TOKEN_COOKIE_NAME, getAuthCookieOptions())
  return res.status(200).json({ message: 'Logged out' })
}

export async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: withMemberships,
    })

    if (!user) {
      res.clearCookie(TOKEN_COOKIE_NAME, getAuthCookieOptions())
      return res.status(401).json({ error: 'Authentication required' })
    }

    return res.status(200).json(toPublicUser(user))
  } catch (error) {
    return next(error)
  }
}
