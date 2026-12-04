import { expect, test } from '@playwright/test'

test('dalla home al confronto con i risultati di Cartiera Aurora', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 810, height: 1080 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await page.getByRole('link', { name: 'Prova il simulatore', exact: true }).tap()
    await page.getByRole('button', { name: 'Simula interruzione' }).tap()
    await page.getByRole('button', { name: 'Confronta le ripartenze' }).tap()
    await expect(page.getByRole('heading', { name: 'Timeline dei ripristini' })).toBeVisible()
    await expect(page.locator('.summary-panels')).toContainText('6 h 20')
    await expect(page.locator('.summary-panels')).toContainText('2 h 20')
    await expect(page.locator('.summary-panels')).toContainText('6 h 45')
  } finally { await context.close() }
})

test('le schermate principali non superano la larghezza della finestra', async ({ page }) => {
  for (const width of [390, 768, 810, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['', 'simulatore', 'builder', 'storico', 'academy', 'challenge', 'presentazione', 'crediti', 'officina']) {
      await page.goto(route ? '/#/' + route : '/')
      await expect(page.locator('main h1')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route + ' ' + width).toBe(width)
    }
  }
})

test('configura la simulazione e genera il report operativo', async ({ page }) => {
  await page.goto('/#/simulatore')
  await page.getByRole('button', { name: 'Modifica i parametri' }).click()
  await page.getByRole('slider', { name: 'Squadre di ripristino' }).press('ArrowRight')
  await page.getByRole('button', { name: 'Simula interruzione' }).click()
  await page.getByRole('button', { name: 'Confronta le ripartenze' }).click()
  await page.getByRole('combobox', { name: 'Obiettivo di Restart Twin' }).selectOption('quick')
  await page.getByRole('combobox', { name: 'Velocità di riproduzione' }).selectOption('2')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Scarica report PDF' }).click()
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/)
})

test('personalizza una fabbrica e riapre il risultato dallo storico', async ({ page }) => {
  await page.goto('/#/builder')
  await page.getByRole('button', { name: /Azienda manifatturiera/ }).click()
  const name = page.getByRole('textbox', { name: 'Nome azienda', exact: true })
  await name.fill('')
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await name.fill('Officina prova')
  await page.getByRole('button', { name: 'Assemblaggio', exact: false }).click()
  await page.getByText('Ripristino, capacità e dipendenze', { exact: true }).click()
  await page.getByRole('checkbox', { name: 'Pianificazione ordini' }).check()
  await page.getByRole('button', { name: 'Scegli l’interruzione' }).click()
  await page.getByRole('checkbox', { name: 'Pianificazione ordini' }).check()
  await page.getByRole('button', { name: 'Simula la mia azienda' }).click()
  await page.getByRole('button', { name: 'Salva nello storico' }).click()
  await page.getByRole('link', { name: 'Storico', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Officina prova' })).toBeVisible()
  await page.getByRole('link', { name: 'Ripeti la simulazione' }).click()
  await expect(page.getByRole('region', { name: 'Risultato della simulazione' })).toBeVisible()
})
