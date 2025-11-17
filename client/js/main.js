// ... EventsStore залишається без змін ...
window.EventsStore = (function () {
  async function all () {
    return Utils.fetch('/events')
  }
  async function add (event) {
    return Utils.fetch('/events', {
      method: 'POST',
      body: JSON.stringify(event)
    }) // (скорочено для прикладу)
  }
  // ... (решта методів store ті самі) ...
  async function update (id, payload) {
    return Utils.fetch(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })
  }
  async function remove (id) {
    return Utils.fetch(`/events/${id}`, { method: 'DELETE' })
  }
  return { getAll: all, add, update, remove }
})()
;(async function () {
  if (!Utils.getToken()) {
    Utils.logout()
    return
  }

  let allEvents = []
  let currentSelectedDate = null

  // DOM Кеш
  const DOM = {
    modalEvent: document.getElementById('event-modal'),
    modalDay: document.getElementById('day-view-modal'),
    form: document.getElementById('event-form'),
    btnAddGlobal: document.getElementById('btn-add-global'),
    btnAddInDay: document.getElementById('btn-add-in-day'),
    btnReport: document.getElementById('btn-generate-report'),
    searchInput: document.getElementById('search-input'),
    searchResultsList: document.getElementById('search-results-list'),
    dateFilterInput: document.getElementById('filter-date-input'),
    btnGoDate: document.getElementById('btn-go-date'),
    btnLogout: document.getElementById('btn-logout'),
    modalTitle: document.getElementById('modal-title'),
    dayViewTitle: document.getElementById('day-view-title'),
    dayViewList: document.getElementById('day-view-list'),
    // Елементи для PDF
    reportDateDisplay: document.getElementById('report-date-display'),
    reportTableBody: document.getElementById('report-table-body'),
    reportContent: document.getElementById('report-content'),
    reportEmptyMsg: document.getElementById('report-empty-msg')
  }

  // ... (closeModal, renderSearchResults, openEventForm залишаються без змін) ...
  const closeModal = () => {
    DOM.modalEvent.setAttribute('aria-hidden', 'true')
    DOM.modalDay.setAttribute('aria-hidden', 'true')
    DOM.form.reset()
    DOM.form.removeAttribute('data-editing-id')
  }

  document.querySelectorAll('.js-modal-close').forEach(btn => {
    btn.addEventListener('click', closeModal)
  })

  // --- ЛОГІКА ПОШУКУ (залишається без змін) ---
  function renderSearchResults (query) {
    DOM.searchResultsList.innerHTML = ''
    if (!query) return

    const found = allEvents.filter(
      ev =>
        ev.title.toLowerCase().includes(query) ||
        (ev.description || '').toLowerCase().includes(query)
    )

    if (found.length === 0) {
      DOM.searchResultsList.innerHTML =
        '<div class="text-muted" style="font-size:12px;">Нічого не знайдено</div>'
      return
    }

    found.forEach(ev => {
      const el = document.createElement('div')
      el.className = 'mini-card'
      el.innerHTML = `<div class="mini-card__date">${ev.date} ${
        ev.time || ''
      }</div><div class="mini-card__title">${ev.title}</div>`
      el.addEventListener('click', () => openEventForm(ev.date, ev))
      DOM.searchResultsList.appendChild(el)
    })
  }

  DOM.searchInput.addEventListener('input', e => {
    renderSearchResults(e.target.value.trim().toLowerCase())
  })

  // --- ВІДКРИТТЯ ФОРМИ (залишається без змін) ---
  function openEventForm (dateIso, eventData = null) {
    closeModal()
    DOM.modalEvent.setAttribute('aria-hidden', 'false')
    document.getElementById('modal-title').textContent = eventData
      ? 'Редагувати'
      : 'Нова подія'
    document.getElementById('event-date').value = dateIso || ''
    if (eventData) {
      DOM.form.setAttribute('data-editing-id', eventData.id)
      document.getElementById('event-title').value = eventData.title
      document.getElementById('event-time').value = eventData.time || ''
      document.getElementById('event-place').value = eventData.place || ''
      document.getElementById('event-desc').value = eventData.description || ''
    } else {
      DOM.form.removeAttribute('data-editing-id')
    }
  }

  // --- ВІДКРИТТЯ ОГЛЯДУ ДНЯ (ОСНОВНА ФУНКЦІЯ) ---
  function openDayView (dateIso) {
    currentSelectedDate = dateIso
    DOM.modalDay.setAttribute('aria-hidden', 'false')

    const prettyDate = new Date(dateIso).toLocaleDateString('uk', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
    DOM.dayViewTitle.textContent = prettyDate
    renderDayList(dateIso)
  }

  function renderDayList (dateIso) {
    DOM.dayViewList.innerHTML = ''
    const dayEvents = allEvents
      .filter(e => e.date === dateIso)
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''))

    if (dayEvents.length === 0) {
      DOM.dayViewList.innerHTML =
        '<p class="text-muted">Подій немає. Відпочивайте! 🌴</p>'
      return
    }

    dayEvents.forEach(ev => {
      const item = document.createElement('div')
      item.className = 'day-event-item'
      item.innerHTML = `
        <div class="day-event-info">
           <h4>${ev.title}</h4>
           <div class="day-event-meta">
             ${ev.time ? '⏰ ' + ev.time : ''} 
             ${ev.place ? '📍 ' + ev.place : ''}
           </div>
        </div>
        <div class="day-event-actions">
           <button class="icon-btn text-blue edit-btn">✎</button>
           <button class="icon-btn text-red delete-btn">🗑</button>
        </div>
      `
      item
        .querySelector('.edit-btn')
        .addEventListener('click', () => openEventForm(dateIso, ev))
      item.querySelector('.delete-btn').addEventListener('click', async () => {
        if (confirm(`Видалити "${ev.title}"?`)) {
          try {
            await EventsStore.remove(ev.id)
            await reloadData()
            renderDayList(dateIso)
          } catch (e) {
            alert(e.message)
          }
        }
      })
      DOM.dayViewList.appendChild(item)
    })
  }

  // --- ЛОГІКА ПЕРЕХОДУ ПО ДАТІ (ОНОВЛЕНО) ---
  function jumpToDate () {
    const val = DOM.dateFilterInput.value
    if (!val) return alert('Будь ласка, оберіть дату')

    const newDate = new Date(val)
    const isoDate = Utils.toISODate(newDate)

    // 1. Оновлюємо календар
    Calendar.setCurrentDate(newDate)
    Calendar.renderMonth(newDate, allEvents)

    // 2. ВІДКРИВАЄМО МОДАЛКУ ДНЯ (Ваша вимога)
    openDayView(isoDate)
  }

  DOM.btnGoDate.addEventListener('click', jumpToDate)

  // При зміні інпуту просто оновлюємо календар (опціонально), але не відкриваємо модалку, щоб не спамити
  // Модалка відкривається тільки по кнопці стрілки
  DOM.dateFilterInput.addEventListener('change', e => {
    if (e.target.value) {
      const d = new Date(e.target.value)
      Calendar.setCurrentDate(d)
      Calendar.renderMonth(d, allEvents)
    }
  })

  DOM.btnReport.addEventListener('click', () => {
    if (!currentSelectedDate) return

    const dayEvents = allEvents
      .filter(e => e.date === currentSelectedDate)
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''))

    const prettyDate = new Date(currentSelectedDate).toLocaleDateString('uk', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    })

    const reportList = document.getElementById('report-list')
    const emptyMsg = document.getElementById('report-empty-msg')
    const dateDisplay = document.getElementById('report-date-display')

    dateDisplay.textContent = prettyDate
    reportList.innerHTML = ''

    if (dayEvents.length === 0) {
      emptyMsg.style.display = 'block'
    } else {
      emptyMsg.style.display = 'none'

      dayEvents.forEach(ev => {
        const card = document.createElement('div')
        card.className = 'report-card'

        const locationHtml = ev.place
          ? `<div class="card-location">📍 ${ev.place}</div>`
          : ''

        const descHtml = ev.description
          ? `<div class="card-description">${ev.description.replace(
              /\n/g,
              '<br>'
            )}</div>`
          : ''

        card.innerHTML = `
                <div class="card-time-col">
                    <span class="card-time">${ev.time || '--:--'}</span>
                </div>
                <div class="card-content-col">
                    <h3 class="card-title">${ev.title}</h3>
                    ${locationHtml}
                    ${descHtml}
                </div>
            `
        reportList.appendChild(card)
      })
    }

    const opt = {
      margin: [10, 10, 10, 10],
      filename: `Plan_${currentSelectedDate}.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }

    html2pdf().set(opt).from(document.getElementById('report-content')).save()
  })

  DOM.form.addEventListener('submit', async e => {
    e.preventDefault()
    const editingId = DOM.form.getAttribute('data-editing-id')
    const payload = {
      title: document.getElementById('event-title').value,
      date: document.getElementById('event-date').value,
      time: document.getElementById('event-time').value,
      place: document.getElementById('event-place').value,
      desc: document.getElementById('event-desc').value
    }

    try {
      if (editingId) {
        await EventsStore.update(editingId, payload)
      } else {
        await EventsStore.add(payload)
      }
      await reloadData()
      closeModal()

      if (currentSelectedDate === payload.date) {
        openDayView(payload.date)
      }
    } catch (err) {
      alert('Помилка: ' + err.message)
    }
  })

  DOM.btnAddGlobal.addEventListener('click', () =>
    openEventForm(Utils.toISODate(Utils.today()))
  )
  DOM.btnAddInDay.addEventListener('click', () =>
    openEventForm(currentSelectedDate)
  )
  DOM.btnLogout.addEventListener('click', () => Utils.logout())

  document.addEventListener('day:click', e => openDayView(e.detail.date))
  document.addEventListener('calendar:monthchange', () =>
    Calendar.renderMonth(Calendar.getCurrentDate(), allEvents)
  )

  async function reloadData () {
    try {
      allEvents = await EventsStore.getAll()
      Calendar.renderMonth(Calendar.getCurrentDate(), allEvents)
      if (DOM.searchInput.value)
        renderSearchResults(DOM.searchInput.value.trim().toLowerCase())
    } catch (err) {
      console.error(err)
      if (err.status === 401) Utils.logout()
    }
  }

  Calendar.init()
  await reloadData()
})()
