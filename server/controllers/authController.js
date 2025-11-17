const asyncHandler = require('express-async-handler')
const jwt = require('jsonwebtoken')
const { User } = require('../models')
const {
  registerValidators,
  loginValidators
} = require('../validators/authValidators')

const generateToken = id => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })
}

const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body

  const userExists = await User.findOne({ where: { email } })
  if (userExists) {
    res.status(400)
    throw new Error('Користувач з такою поштою вже існує')
  }

  const user = await User.create({ username, email, password })

  if (user) {
    res.status(201).json({
      _id: user.id,
      username: user.username,
      email: user.email,
      token: generateToken(user.id)
    })
  } else {
    res.status(400)
    throw new Error('Невірні дані користувача')
  }
})

// Вхід
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ where: { email } })

  if (user && (await user.validatePassword(password))) {
    res.json({
      _id: user.id,
      username: user.username,
      email: user.email,
      token: generateToken(user.id)
    })
  } else {
    res.status(401)
    throw new Error('Невірний email або пароль')
  }
})

module.exports = {
  register,
  login,
  registerValidators,
  loginValidators
}
