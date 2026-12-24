import { TOKEN_COOKIE_NAME, verifyAuthToken } from '../utils/auth.js'

export function requireAuth(req, res, next) {
  const token = req.cookies?.[TOKEN_COOKIE_NAME]

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  try {
    req.user = verifyAuthToken(token)
    return next()
  } catch (error) {
    // TokenExpiredError and NotBeforeError are both subclasses of JsonWebTokenError
    if (['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'].includes(error.name)) {
      return res.status(401).json({ error: 'Invalid or expired token' })
    }
    return next(error)
  }
}
