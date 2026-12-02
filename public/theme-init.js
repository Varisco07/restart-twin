/* global document, window, localStorage, matchMedia, requestAnimationFrame, cancelAnimationFrame, Event */
(() => {
  const key = 'restart-twin.theme'
  const root = document.documentElement
  const meta = document.querySelector('meta[name="theme-color"]')
  const system = matchMedia('(prefers-color-scheme: light)')
  const valid = value => value === 'light' || value === 'dark'
  let selected
  let frame

  function apply(theme, startup = false) {
    if (!startup) {
      cancelAnimationFrame(frame)
      root.classList.add('theme-switching')
    }
    root.dataset.theme = theme
    if (meta) meta.content = theme === 'light' ? '#f3f6fb' : '#101216'
    window.dispatchEvent(new Event('restart-twin:theme-change'))
    if (!startup) frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => root.classList.remove('theme-switching'))
    })
  }

  function effectiveTheme() {
    return valid(selected) ? selected : system.matches ? 'light' : 'dark'
  }

  try { selected = localStorage.getItem(key) } catch { /* Use the system preference. */ }
  apply(effectiveTheme(), true)

  window.addEventListener('restart-twin:theme-select', event => {
    if (!valid(event.detail)) return
    selected = event.detail
    apply(selected)
    try { localStorage.setItem(key, selected) } catch { /* Keep the choice in this tab. */ }
  })
  window.addEventListener('storage', event => {
    if (event.key !== key || event.storageArea !== localStorage || (!valid(event.newValue) && event.newValue !== null)) return
    selected = event.newValue
    apply(effectiveTheme())
  })
  system.addEventListener('change', () => {
    if (!valid(selected)) apply(effectiveTheme())
  })
})()
