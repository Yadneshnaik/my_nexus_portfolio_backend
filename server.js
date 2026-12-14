
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const contactRoutes = require('./routes/contactRoutes')

const app = express()
const PORT = process.env.PORT || 5000

const allowedOrigins = (
  process.env.CLIENT_ORIGIN || 'http://localhost:5173'
)
  .split(',')
  .map(origin => origin.trim().replace(/\/$/, ''))

app.use(helmet())

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
      return callback(null, true)
    }

    console.error('Blocked CORS origin:', origin)
    return callback(new Error('Origin not allowed by CORS'))
  }
}))

app.use(express.json({ limit: '20kb' }))

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'NEXUS YADNESH API'
  })
})

app.use(
  '/api/contact',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 8,
    standardHeaders: 'draft-7',
    legacyHeaders: false
  })
)

app.use('/api/contact', contactRoutes)

app.use((err, req, res, next) => {
  console.error(err.message)

  res.status(err.status || 500).json({
    message: err.status
      ? err.message
      : 'Server error. Please try again later.'
  })
})

async function start() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing')
    }

    await mongoose.connect(process.env.MONGODB_URI)

    console.log('MongoDB connected')

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`NEXUS API running on port ${PORT}`)
    })

  } catch (error) {
    console.error('Startup failed:', error.message)
    process.exit(1)
  }
}

start()
