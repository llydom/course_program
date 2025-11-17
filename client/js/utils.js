const API_URL = 'http://localhost:5001/api'

const Utils = {
  formatMonthYear (date) {
    return date.toLocaleString('uk', { month: 'long', year: 'numeric' })
  },

  toISODate (date) {
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')

    return `${year}-${month}-${day}`
  },

  isSameDate (a, b) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    )
  },

  today () {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  },

  getToken: () => localStorage.getItem('token'),

  saveToken: token => localStorage.setItem('token', token),

  logout: () => {
    localStorage.removeItem('token')
    window.location.href = 'login.html'
  },

  fetch: async (path, options = {}) => {
    const token = Utils.getToken()
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers
    })

    if (!response.ok) {
      let errorData
      try {
        errorData = await response.json()
      } catch (e) {
        errorData = { message: response.statusText }
      }

      const error = new Error(
        errorData.message || 'Сталася невідома помилка сервера'
      )
      error.status = response.status
      error.errors = errorData.errors

      throw error
    }

    if (response.status === 204) {
      return null
    }

    return response.json()
  }
}
