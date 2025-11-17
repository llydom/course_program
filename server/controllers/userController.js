const asyncHandler = require('express-async-handler')

const getUserProfile = asyncHandler(async (req, res) => {
  const user = req.user
  if (user) {
    res.json({
      _id: user.id,
      username: user.username,
      email: user.email
    })
  } else {
    res.status(404)
    throw new Error('Користувача не знайдено')
  }
})

module.exports = {
  getUserProfile
}
