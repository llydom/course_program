const { body, validationResult } = require('express-validator')

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }
  next()
}

const eventValidators = [
  body('title', "Назва є обов'язковою").notEmpty().trim().escape(),
  body('date', "Дата є обов'язковою і має бути у форматі YYYY-MM-DD")
    .isISO8601()
    .toDate(),
  body('time', 'Некоректний формат часу (HH:MM)')
    .optional({ checkFalsy: true })
    .matches(/^([0-9]{2}):([0-9]{2})$/),
  body('place').optional().trim().escape(),
  body('description').optional().trim().escape(),
  handleValidationErrors
]

module.exports = {
  eventValidators
}
