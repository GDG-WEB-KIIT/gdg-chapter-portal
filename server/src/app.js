import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'

import authRoutes from './routes/auth.js'
import eventsRoutes from './routes/events.js'

// The Express app is created here and started in index.js.
// Keeping them apart makes the app easy to import in tests later.
const app = express()

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())
app.use(cookieParser())

// Health check: lets you (and CI, and the deploy platform) see the API is up.
// It does not touch the database on purpose.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/events', eventsRoutes)

// Error handler: must stay after all routes.
// Keeps stack traces and database details out of responses.
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err)
  }

  // Client errors raised by express.json(), such as malformed JSON
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Invalid request' })
  }

  console.error(err)
  return res.status(500).json({ error: 'Server error' })
})

export default app
