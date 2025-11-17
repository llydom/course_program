document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm')
  const registerForm = document.getElementById('registerForm')

  if (loginForm) {
    loginForm.addEventListener('submit', async e => {
      e.preventDefault()
      const email = loginForm.querySelector('input[type="email"]').value
      const password = loginForm.querySelector('input[type="password"]').value

      try {
        const data = await Utils.fetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        })

        Utils.saveToken(data.token)
        alert('Вхід успішний!')
        window.location.href = 'index.html'
      } catch (err) {
        alert('Помилка: ' + (err.message || 'Невірна пошта або пароль!'))
      }
    })
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async e => {
      e.preventDefault()
      const username = registerForm.querySelector('input[type="text"]').value
      const email = registerForm.querySelector('input[type="email"]').value
      const password = registerForm.querySelectorAll(
        'input[type="password"]'
      )[0].value
      const confirmPassword = registerForm.querySelectorAll(
        'input[type="password"]'
      )[1].value

      if (password !== confirmPassword) {
        alert('Паролі не співпадають!')
        return
      }

      try {
        await Utils.fetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ username, email, password })
        })

        alert('Реєстрація успішна! Тепер, будь ласка, увійдіть.')
        window.location.href = 'login.html'
      } catch (err) {
        alert(
          'Помилка реєстрації: ' + (err.message || 'Перевірте введені дані')
        )
      }
    })
  }
})
