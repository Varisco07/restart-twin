/* global document, localStorage, matchMedia */
// Set the theme before the page styles render.
let savedTheme
try {
  savedTheme = localStorage.getItem('restart-twin.theme')
} catch {
  // The system preference can still be used with storage disabled.
}

const lightTheme = savedTheme === 'light' ||
  (savedTheme !== 'dark' && matchMedia('(prefers-color-scheme: light)').matches)

if (lightTheme) {
  document.documentElement.dataset.theme = 'light'
  document.querySelector('meta[name="theme-color"]').content = '#f3f6fb'
}
