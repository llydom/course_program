const asyncHandler = require('express-async-handler')
const { Event } = require('../models')
const { eventValidators } = require('../validators/eventValidators')

const getAllEvents = asyncHandler(async (req, res) => {
  const events = await Event.findAll({
    where: { userId: req.user.id },
    order: [
      ['date', 'ASC'],
      ['time', 'ASC']
    ]
  })
  res.json(events)
})

const createEvent = asyncHandler(async (req, res) => {
  const { title, description, date, time, place } = req.body

  const event = await Event.create({
    title,
    description,
    date,
    time: time || null,
    place: place || null,
    userId: req.user.id
  })

  res.status(201).json(event)
})

const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByPk(req.params.id)

  if (!event) {
    res.status(404)
    throw new Error('Подію не знайдено')
  }

  if (event.userId !== req.user.id) {
    res.status(403)
    throw new Error('Доступ заборонено')
  }

  const updatedEvent = await event.update(req.body)
  res.json(updatedEvent)
})

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByPk(req.params.id)

  if (!event) {
    res.status(404)
    throw new Error('Подію не знайдено')
  }

  if (event.userId !== req.user.id) {
    res.status(403)
    throw new Error('Доступ заборонено')
  }

  await event.destroy()
  res.status(200).json({ message: 'Подію видалено', id: req.params.id })
})

module.exports = {
  getAllEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  eventValidators
}
