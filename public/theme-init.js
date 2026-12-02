/* global document, localStorage */
// Restore the saved theme before the page styles render.
try {
  if (localStorage.getItem('restart-twin.theme') === 'light') {
    document.documentElement.dataset.theme = 'light'
    document.querySelector('meta[name="theme-color"]').content = '#f3f6fb'
  }
} catch {
  // The default theme is declared in the document.
}
