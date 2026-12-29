const express = require('express');
const mongoose = require('mongoose');
const Contact = require('../models/Contact');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: 'Database is not connected. Please try again later.'
      });
    }

    const { name, email, subject, message } = req.body || {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (!cleanName || cleanName.length > 80) {
      return res.status(400).json({ message: 'Enter a valid name (maximum 80 characters).' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 120) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }

    if (!cleanSubject || cleanSubject.length > 120) {
      return res.status(400).json({ message: 'Enter a valid subject (maximum 120 characters).' });
    }

    if (cleanMessage.length < 10 || cleanMessage.length > 3000) {
      return res.status(400).json({ message: 'Message must be between 10 and 3000 characters.' });
    }

    const contact = await Contact.create({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage
    });

    return res.status(201).json({
      success: true,
      message: 'Your message has been received successfully.',
      id: contact._id
    });
  } catch (error) {
    console.error('Contact submission failed:', error);
    return res.status(500).json({
      message: 'Unable to save your message. Please try again later.'
    });
  }
});

module.exports = router;
