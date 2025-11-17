// middleware/authMiddleware.js
const jwt = require('jsonwebtoken')
const asyncHandler = require('express-async-handler')
const { User } = require('../models')

const protect = asyncHandler(async (req, res, next) => {
  let token

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1]

      const decoded = jwt.verify(token, process.env.JWT_SECRET)

      req.user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] }
      })

      if (!req.user) {
        res.status(401)
        throw new Error('Користувача не знайдено')
      }

      next()
    } catch (error) {
      console.error(error)
      res.status(401)
      throw new Error('Не авторизований, токен недійсний')
    }
  }

  if (!token) {
    res.status(401)
    throw new Error('Не авторизований, токен відсутній')
  }
})

module.exports = { protect }
