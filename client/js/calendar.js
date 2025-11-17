const Calendar = (function () {
  let currentDate = new Date()
  currentDate.setDate(1)
  const gridEl = document.getElementById('calendar-grid')
  const monthLabel = document.getElementById('month-label')
  const dayTemplate = document.getElementById('day-template')

  function renderMonth (date, events) {
    gridEl.innerHTML = ''
    monthLabel.textContent = Utils.formatMonthYear(date)
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const startDayIndex = (firstDay.getDay() + 6) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const prevDays = startDayIndex
    const totalCells = Math.ceil((prevDays + daysInMonth) / 7) * 7
    const startDate = new Date(year, month, 1 - prevDays)

    for (let i = 0; i < totalCells; i++) {
      const cellDate = new Date(startDate)
      cellDate.setDate(startDate.getDate() + i)
      const tpl = dayTemplate.content.cloneNode(true)
      const cell = tpl.querySelector('.day-cell')
      const num = tpl.querySelector('.day-cell__number')
      const eventsWrap = tpl.querySelector('.day-cell__events')
      num.textContent = cellDate.getDate()
      if (cellDate.getMonth() !== month) cell.classList.add('day-cell--other')
      if (Utils.isSameDate(cellDate, Utils.today())) cell.classList.add('today')
      const dayKey = Utils.toISODate(cellDate)
      const dayEvents = events.filter(e => e.date === dayKey)
      dayEvents.slice(0, 3).forEach(ev => {
        const chip = document.createElement('div')
        chip.className = 'event-chip'
        chip.textContent = ev.title
        chip.title = ev.title
        eventsWrap.appendChild(chip)
      })
      cell.addEventListener('click', () => {
        document.dispatchEvent(
          new CustomEvent('day:click', { detail: { date: dayKey } })
        )
      })
      gridEl.appendChild(tpl)
    }
  }
  function prevMonth () {
    currentDate.setMonth(currentDate.getMonth() - 1)
    dispatchMonthChange()
  }

  function nextMonth () {
    currentDate.setMonth(currentDate.getMonth() + 1)
    dispatchMonthChange()
  }

  function dispatchMonthChange () {
    const ev = new CustomEvent('calendar:monthchange', {
      detail: { date: currentDate }
    })
    document.dispatchEvent(ev)
  }

  function init () {
    document.getElementById('prev-month').addEventListener('click', prevMonth)
    document.getElementById('next-month').addEventListener('click', nextMonth)
  }

  function renderList (events, date) {
    const list = document.getElementById('event-list')
    list.innerHTML = ''
    const sorted = events
      .slice()
      .sort((a, b) =>
        (a.date + a.time || '').localeCompare(b.date + b.time || '')
      )
    sorted.forEach(ev => {
      const card = document.createElement('div')
      card.className = 'event-card'
      const info = document.createElement('div')
      info.className = 'event-card__info'
      const title = document.createElement('div')
      title.className = 'event-card__title'
      title.textContent = ev.title
      const meta = document.createElement('div')
      meta.className = 'event-card__meta'
      meta.textContent = `${ev.date}${ev.time ? ' • ' + ev.time : ''} ${
        ev.place ? ' • ' + ev.place : ''
      }`
      info.appendChild(title)
      info.appendChild(meta)
      const actions = document.createElement('div')
      actions.className = 'event-card__actions'
      const btn = document.createElement('button')
      btn.className = 'btn btn--ghost'
      btn.textContent = 'Редагувати'
      btn.addEventListener('click', () => {
        document.dispatchEvent(
          new CustomEvent('event:edit', { detail: { id: ev.id } })
        )
      })
      actions.appendChild(btn)
      card.appendChild(info)
      card.appendChild(actions)
      list.appendChild(card)
    })
  }

  function setCurrentDate (date) {
    currentDate = new Date(date)
    currentDate.setDate(1)
  }

  return {
    init,
    renderMonth,
    renderList,
    getCurrentDate: () => currentDate,
    setCurrentDate
  }
})()
