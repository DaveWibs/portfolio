// Apply a saved theme before the first paint, even on the case study pages.
const root = document.documentElement
function applyTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('.theme')?.setAttribute('aria-pressed', String(dark))
}

try {
  applyTheme(localStorage.getItem('theme') === 'dark')
} catch {
  applyTheme(false)
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll(".theme, .views").forEach(control => { control.hidden = false })
  applyTheme(root.dataset.theme === 'dark')
  document.querySelector('.theme').addEventListener('click', () => {
    applyTheme(root.dataset.theme !== 'dark')
    try {
      localStorage.setItem('theme', root.dataset.theme)
    } catch {
      // The switch still works when browser storage is disabled.
    }
  })

  const projects = document.querySelector('.projects')
  const views = document.querySelectorAll('.views button')
  views.forEach(button => {
    button.addEventListener('click', () => {
      projects.classList.toggle('list', button.value === 'list')
      views.forEach(view => view.setAttribute('aria-pressed', String(view === button)))
    })
  })

  const cat = document.querySelector('.easter-egg')
  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
  let progress = 0
  let timeout
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') cat.hidden = true
    progress = event.key === code[progress] ? progress + 1 : 0
    if (progress === code.length) {
      progress = 0
      cat.hidden = false
      clearTimeout(timeout)
      timeout = setTimeout(() => { cat.hidden = true }, 3500)
    }
  })
})
