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

  if (window.HTMLDialogElement?.prototype.showModal) {
    setupScreenshots()
    setupSecret()
  }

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
      if (e.key === 'Escape' && !document.querySelector('dialog[open]') && !$('#about').hidden)
        closePanel($('#about'))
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

// Use the same window controls for screenshots and the hidden game.
function openWindow(name, title, content) {
  const panel = document.createElement('dialog')
  panel.className = 'window ' + name
  panel.setAttribute('aria-label', title)
  panel.innerHTML = `<div class="titlebar">
    <button type="button" class="close" aria-label="Close"></button>
    <span class="stripe"></span><span></span><span class="stripe"></span>
    </div>${content}`
  panel.querySelector('.titlebar span:nth-of-type(2)').textContent = title
  panel.querySelector('.close').onclick = () => panel.close()
  panel.onclose = () => panel.remove()
  document.body.append(panel)
  panel.showModal()
  return panel
}

function setupScreenshots() {
  const links = [...document.querySelectorAll('.screenshot > a')]
  for (const link of links) {
    link.setAttribute('aria-haspopup', 'dialog')
    link.onclick = (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const panel = openWindow(
        'viewer',
        'Screenshots',
        `
        <div class="viewport"><img alt="" /></div>
        <div class="viewer-tools">
          <button type="button" aria-label="Previous screenshot">←</button>
          <span aria-live="polite" aria-atomic="true"></span>
          <button type="button" aria-label="Next screenshot">→</button>
          <button type="button" class="zoom">Full size</button>
        </div>`,
      )
      const viewport = panel.querySelector('.viewport')
      const image = viewport.querySelector('img')
      const [previous, next, zoom] = panel.querySelectorAll('.viewer-tools button')
      const status = panel.querySelector('.viewer-tools span')
      let current = links.indexOf(link)
      function setZoom(full) {
        viewport.classList.toggle('full', full)
        viewport.tabIndex = full ? 0 : -1
        zoom.textContent = full ? 'Fit' : 'Full size'
        viewport.scrollTo(0, 0)
        if (full) viewport.focus({ preventScroll: true })
      }
      function show(step) {
        current = (current + step + links.length) % links.length
        const target = links[current]
        const title = target.querySelector('.shot-bar span').textContent
        status.textContent = links.length === 1 ? title : `${current + 1} / ${links.length} · ${title}`
        image.alt = target.querySelector('img').alt
        image.src = target.href
        setZoom(false)
      }
      previous.hidden = next.hidden = links.length === 1
      previous.onclick = () => show(-1)
      next.onclick = () => show(1)
      zoom.onclick = image.onclick = () => setZoom(!viewport.classList.contains('full'))
      panel.onkeydown = (event) => {
        if (links.length < 2 || viewport.classList.contains('full')) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          show(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }
      show(0)
    }
  }
}

function playCatCache() {
  const panel = openWindow(
    'surprise',
    'Cat Cache',
    `
    <div class="scoreboard"><span></span><span></span></div>
    <div class="deck"></div>
    <div class="reward" hidden><h2>Cache cleared!</h2></div>
    <div class="game-controls">
      <span role="status">Find all six pairs to wake the cat.</span>
      <button class="key" type="button">Shuffle</button>
    </div>`,
  )
  const assets = new URL('.', document.querySelector('link[rel=icon]').href)
  const icons = [
    ['cat.svg', 'Cat'],
    ['mac.png', 'Computer'],
    ['folder.png', 'Folder'],
    ['chat.png', 'Speech bubble'],
    ['access.png', 'Accessibility'],
    ['clapperboard.png', 'Clapperboard'],
  ]
  const deck = panel.querySelector('.deck')
  const message = panel.querySelector('[role=status]')
  const reward = panel.querySelector('.reward')
  const shuffle = panel.querySelector('.key')
  const [score, record] = panel.querySelectorAll('.scoreboard span')
  const cat = new Image()
  cat.src = new URL('cat.png', assets)
  cat.alt = 'A black cat sticks out its tongue.'
  reward.append(cat)
  let moves, pairs, turned
  let best = 0
  try {
    best = Number(localStorage.getItem('cat-cache-best')) || 0
  } catch {}
  function update() {
    score.textContent = `${pairs}/6 pairs · ${moves} ${moves === 1 ? 'move' : 'moves'}`
    record.textContent = 'Best ' + (best || '—')
  }
  function start() {
    pairs = moves = 0
    turned = []
    deck.replaceChildren()
    reward.hidden = true
    deck.hidden = false
    shuffle.textContent = 'Shuffle'
    message.textContent = 'Find all six pairs to wake the cat.'
    const cards = [...icons, ...icons]
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[cards[i], cards[j]] = [cards[j], cards[i]]
    }
    cards.forEach(([file, name], i) => {
      const card = document.createElement('button')
      const icon = new Image()
      icon.src = new URL(file, assets)
      icon.alt = name
      card.append(icon)
      function hide() {
        icon.hidden = true
        card.setAttribute('aria-label', `Card ${i + 1}, face down`)
        card.className = ''
      }
      hide()
      card.onclick = () => {
        if (turned.length === 1 && turned[0].card === card) return
        // Leave a mismatch visible until the next turn. No timer or speed requirement.
        if (turned.length === 2) {
          turned.forEach((item) => item.hide())
          turned = []
        }
        card.className = 'revealed'
        icon.hidden = false
        card.setAttribute('aria-label', `Card ${i + 1}, ${name}`)
        turned.push({ card, name, hide })
        message.textContent = name + '. Pick another card.'
        if (turned.length < 2) return
        moves++
        const first = turned[0].name
        if (first === name) {
          pairs++
          message.textContent = name + ' pair found!'
          for (const item of turned) {
            item.card.className = 'matched'
            item.card.setAttribute('aria-disabled', 'true')
            item.card.tabIndex = -1
            item.card.onclick = null
          }
          turned = []
          if (pairs === icons.length) {
            if (!best || moves < best) {
              best = moves
              try {
                localStorage.setItem('cat-cache-best', String(best))
              } catch {}
            }
            deck.hidden = true
            reward.hidden = false
            message.textContent = `You woke the cat in ${moves} moves!`
            shuffle.textContent = 'Play again'
            shuffle.focus()
          } else deck.querySelector('button:not(.matched)').focus({ preventScroll: true })
        } else message.textContent = first + ' and ' + name + '. Try again.'
        update()
      }
      deck.append(card)
    })
    update()
    deck.firstChild.focus()
  }
  deck.onkeydown = (event) => {
    const step = { ArrowUp: -4, ArrowDown: 4, ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    const cards = [...deck.children]
    const index = cards.indexOf(event.target)
    for (let i = index + step; i >= 0 && i < cards.length; i += step) {
      if (cards[i].tabIndex === 0) {
        cards[i].focus()
        break
      }
    }
  }
  shuffle.onclick = start
  start()
}

function setupSecret() {
  const code = [
    'arrowup',
    'arrowup',
    'arrowdown',
    'arrowdown',
    'arrowleft',
    'arrowright',
    'arrowleft',
    'arrowright',
    'b',
    'a',
  ]
  let recent = []
  document.addEventListener('keydown', (event) => {
    if (
      event.repeat ||
      event.key === 'Shift' ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.target.isContentEditable ||
      event.target.closest('input, textarea, select, dialog') ||
      document.querySelector('dialog[open]')
    )
      return
    recent.push(event.key.toLowerCase())
    if (recent.length > code.length) recent.shift()
    if (recent.length === code.length && code.every((key, i) => key === recent[i])) {
      recent = []
      playCatCache()
    }
  })
  const logo = document.querySelector('body:not(.detail) .brand')
  let taps = 0
  let last = 0
  logo?.addEventListener('click', (event) => {
    taps = event.timeStamp - last > 800 ? 1 : taps + 1
    last = event.timeStamp
    if (taps === 5) {
      event.preventDefault()
      event.stopImmediatePropagation()
      taps = 0
      playCatCache()
    }
  })
}
