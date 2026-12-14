const express = require('express')
const Contact = require('../models/Contact')
const router = express.Router()

router.post('/', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {}
    if (![name, email, subject, message].every(v => typeof v === 'string' && v.trim())) {
      return res.status(400).json({ message: 'Please complete all fields.' })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address.' })
    }
    if (message.trim().length < 10) return res.status(400).json({ message: 'Message must contain at least 10 characters.' })
    const contact = await Contact.create({
      name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim()
    })
    res.status(201).json({ message: 'Message received successfully.', id: contact._id })
  } catch (error) { next(error) }
})

module.exports = router
