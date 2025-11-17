// validators/authValidators.js
const { body, validationResult } = require('express-validator')

// Middleware для обробки помилок валідації
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }
  next()
}

const registerValidators = [
  body('username', "Ім'я користувача є обов'язковим")
    .notEmpty()
    .trim()
    .escape(),
  body('email', 'Будь ласка, введіть коректну пошту')
    .isEmail()
    .normalizeEmail(),
  body('password', 'Пароль має бути мінімум 6 символів').isLength({ min: 6 }),
  handleValidationErrors
]

const loginValidators = [
  body('email', 'Будь ласка, введіть коректну пошту')
    .isEmail()
    .normalizeEmail(),
  body('password', "Пароль є обов'язковим").notEmpty(),
  handleValidationErrors
]

module.exports = {
  registerValidators,
  loginValidators
}
