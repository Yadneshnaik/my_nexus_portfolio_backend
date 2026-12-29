const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const contactRoutes = require('./routes/contactRoutes');

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map(value => value.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    // Allow server-to-server requests and local tools without an Origin header.
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    console.warn('CORS blocked origin:', origin);
    return callback(new Error('Origin not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json({ limit: '20kb' }));

app.get('/', (req, res) => {
  res.status(200).send('NEXUS YADNESH API is running.');
});

app.get('/api/health', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(200).json({
    status: databaseConnected ? 'ok' : 'degraded',
    service: 'NEXUS YADNESH API',
    database: databaseConnected ? 'connected' : 'disconnected'
  });
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many messages. Please try again later.' }
});

app.use('/api/contact', contactLimiter);
app.use('/api/contact', contactRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((err, req, res, next) => {
  console.error('API error:', err.message);

  if (err.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ message: 'This website is not allowed to access the API.' });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }

  res.status(500).json({ message: 'Server error. Please try again later.' });
});

module.exports = app;
