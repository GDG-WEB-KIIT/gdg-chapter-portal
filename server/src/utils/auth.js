import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const SALT_ROUNDS = 10
const TOKEN_COOKIE_NAME = 'token'
const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not set in environment variables')
  }
  return secret
}

export function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS)
}

export function comparePassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash)
}

// Only put { userId } in here. Roles can change while a token is still valid,
// so they must always be read from the database.
export function signAuthToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: TOKEN_MAX_AGE_MS / 1000 })
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] })
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: TOKEN_MAX_AGE_MS,
  }
}

export { TOKEN_COOKIE_NAME }
