// Resolve the appearance in the head so a saved theme is ready before first paint.
const root = document.documentElement
const systemDark = matchMedia('(prefers-color-scheme: dark)')
const preferences = { theme: 'auto', bg: 'auto', large: false }

function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem('daveos'))
    if (['light', 'dark', 'auto'].includes(saved?.theme)) preferences.theme = saved.theme
    if (['auto', 'hills', 'night', 'solid'].includes(saved?.bg)) preferences.bg = saved.bg
    preferences.large = saved?.large === true
  } catch {
    // Use the current page's settings if storage isn't available.
  }
}

function applyPreferences() {
  const dark = preferences.theme === 'auto' ? systemDark.matches : preferences.theme === 'dark'
  root.dataset.theme = dark ? 'dark' : 'light'
  root.dataset.bg = preferences.bg
  root.classList.toggle('large', preferences.large)
  const toggle = document.querySelector('.appearance')
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(dark))
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
  }
  for (const option of document.querySelectorAll('#settings input')) {
    if (option.type === 'checkbox') option.checked = preferences.large
    else option.checked = option.value === (option.name === 'theme' ? preferences.theme : preferences.bg)
  }
}

function updatePreferences(changes) {
  Object.assign(preferences, changes)
  applyPreferences()
  try {
    localStorage.setItem('daveos', JSON.stringify(preferences))
  } catch {
    // Switching themes still works in a storage-restricted browser.
  }
}

loadPreferences()
applyPreferences()
systemDark.addEventListener('change', applyPreferences)
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    loadPreferences()
    applyPreferences()
  }
})

document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector) => document.querySelector(selector)
  const all = (selector) => document.querySelectorAll(selector)
  const time = new Intl.DateTimeFormat('en-AU', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Australia/Sydney',
  })
  function tick() {
    $('.localtime').textContent = time.format(new Date())
  }
  tick()
  setInterval(tick, 15000)
  const toggle = $('.appearance')
  toggle.hidden = false
  toggle.onclick = () => updatePreferences({ theme: root.dataset.theme === 'dark' ? 'light' : 'dark' })
  applyPreferences()

  // Keep the original portfolio's keyboard Easter egg.
  const code = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
  ]
  let progress = 0
  let timer
  document.addEventListener('keydown', (event) => {
    const cat = $('.surprise')
    if (event.key === 'Escape') cat.hidden = true
    progress = event.key === code[progress] ? progress + 1 : 0
    if (progress === code.length) {
      progress = 0
      cat.hidden = false
      clearTimeout(timer)
      timer = setTimeout(() => {
        cat.hidden = true
      }, 3500)
    }
  })

  const dialog = $('#settings')
  if (dialog) {
    root.classList.add('enhanced')
    const wide = matchMedia('(min-width:1051px)')
    const panels = [...all('main section.window')]
    const order = [...panels]
    const triggers = new Map()
    $('#about').hidden = true

    function raise(panel) {
      order.splice(order.indexOf(panel), 1)
      order.push(panel)
      order.forEach((p, n) => (p.style.zIndex = n + 1))
    }
    function position(panel, x, y) {
      const bounds = panel.getBoundingClientRect()
      const origin = $('main').getBoundingClientRect()
      const left = bounds.left - Number(panel.dataset.x || 0)
      const top = bounds.top - Number(panel.dataset.y || 0)
      const maxX = innerWidth - left - bounds.width - 16
      const maxY = Math.max(innerHeight + origin.top, origin.bottom) - top - bounds.height - 60
      x = Math.max(10 - left, Math.min(maxX, x))
      y = Math.max(origin.top + 10 - top, Math.min(maxY, y))
      panel.dataset.x = x
      panel.dataset.y = y
      panel.style.transform = 'translate(' + x + 'px,' + y + 'px)'
    }
    function resetPositions() {
      panels.forEach((p) => {
        p.style.transform = ''
        delete p.dataset.x
        delete p.dataset.y
      })
    }
    function openPanel(id, trigger) {
      const panel = document.getElementById(id)
      if (!panels.includes(panel)) return
      if (trigger) triggers.set(panel, trigger)
      panel.hidden = false
      raise(panel)
      panel.tabIndex = -1
      panel.focus({ preventScroll: true })
      panel.scrollIntoView({ block: panel.offsetHeight > innerHeight ? 'start' : 'nearest' })
    }
    function closePanel(panel) {
      if (panel === dialog) return dialog.close()
      panel.hidden = true
      const source = triggers.get(panel)
      const fallback = document.querySelector('[data-open="' + panel.id + '"]')
      if (source?.getClientRects().length) source.focus()
      else fallback?.focus()
    }
    for (const button of all('[data-hide]')) {
      button.hidden = false
      button.onclick = () => closePanel(document.getElementById(button.dataset.hide))
    }
    for (const link of all('[data-open]')) {
      link.onclick = (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        openPanel(link.dataset.open, link)
      }
    }
    for (const panel of panels) {
      panel.onfocusin = panel.onpointerdown = () => raise(panel)
      let start
      const bar = panel.querySelector('.titlebar')
      bar.onpointerdown = (e) => {
        if (e.target.closest('button') || !wide.matches || e.button !== 0) return
        start = [e.clientX - Number(panel.dataset.x || 0), e.clientY - Number(panel.dataset.y || 0)]
        bar.setPointerCapture(e.pointerId)
      }
      bar.onpointermove = (e) => {
        if (start && bar.hasPointerCapture(e.pointerId))
          position(panel, e.clientX - start[0], e.clientY - start[1])
      }
      bar.onlostpointercapture = () => {
        start = null
      }
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dialog.open && !$('#about').hidden) closePanel($('#about'))
    })
    $('#display').hidden = false
    $('#display').onclick = () => dialog.showModal()
    dialog.onchange = (event) => {
      updatePreferences({
        theme: $('[name=theme]:checked').value,
        bg: $('[name=background]:checked').value,
        large: $('#large').checked,
      })
      if (event.target.id === 'large') resetPositions()
    }
    $('#reset').onclick = () => {
      resetPositions()
      $('#about').hidden = true
      $('#welcome').hidden = $('#projects').hidden = false
      dialog.close()
      window.scrollTo(0, 0)
    }
    window.addEventListener('resize', resetPositions)
    $('.brand').onclick = () => openPanel('welcome')
    function followHash() {
      const target = document.getElementById(location.hash.slice(1))
      const panel = target?.closest('section.window')
      if (panel) {
        openPanel(panel.id)
        if (target !== panel) target.scrollIntoView({ block: 'nearest' })
      }
    }
    window.addEventListener('hashchange', followHash)
    followHash()
  }
})
