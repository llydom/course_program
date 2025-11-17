const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const dotenv = require('dotenv')
dotenv.config()
const sequelize = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const eventRoutes = require('./routes/eventRoutes')
const userRoutes = require('./routes/userRoutes')
const errorHandler = require('./middleware/errorHandler')

const app = express()

app.use(helmet())

app.use(
  cors({
    origin: 'http://127.0.0.1:5500',
    credentials: true
  })
)
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/users', userRoutes)

app.use(errorHandler)

const PORT = process.env.PORT || 5000

async function start () {
  try {
    await sequelize.authenticate()
    console.log('Database connection established successfully.')

    await sequelize.sync()
    console.log('Database synchronized.')

    app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`)
    )
  } catch (err) {
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

start()
