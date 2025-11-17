const express = require('express')
const router = express.Router()
const events = require('../controllers/eventController')
const { protect } = require('../middleware/authMiddleware')

router.use(protect)

router.route('/').get(events.getAllEvents).post(events.createEvent)

router.route('/:id').put(events.updateEvent).delete(events.deleteEvent)

module.exports = router
