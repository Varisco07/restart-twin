import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('condivide, esporta e importa tre casi su un browser separato', async ({ browser, page }) => {
  await page.goto('/#/officina')
  const event = page.getByRole('combobox', { name: 'Interruzione', exact: true })
  for (const index of ['0', '1', '2']) {
    await event.selectOption(index)
    await page.getByRole('button', { name: 'Simula interruzione' }).click()
    await page.getByRole('button', { name: 'Salva nello storico' }).click()
    await expect(page.getByRole('status')).toContainText('Simulazione salvata')
  }
  await page.getByRole('button', { name: 'Condividi scenario' }).click()
  const url = await page.getByLabel('Link con parametri e nomi del caso').inputValue()
  await page.getByRole('link', { name: 'Storico', exact: true }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Esporta storico JSON' }).click()
  const path = await (await download).path()
  const backup = await readFile(path)

  const other = await browser.newContext()
  try {
    const recipient = await other.newPage()
    await recipient.goto(url)
    await expect(recipient.getByRole('region', { name: 'Risultato della simulazione' })).toBeVisible()
    await expect(recipient.getByRole('heading', { name: 'Fermo di due reparti' })).toBeVisible()
    await recipient.getByRole('link', { name: 'Storico', exact: true }).click()
    await expect(recipient.getByRole('heading', { name: 'Il tuo storico è vuoto' })).toBeVisible()
    const upload = recipient.getByLabel('Importa storico JSON')
    await upload.setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: backup })
    await expect(recipient.getByRole('status')).toContainText('Simulazioni aggiunte: 3')
    await upload.setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: backup })
    await expect(recipient.getByRole('status')).toContainText('Simulazioni aggiunte: 0')
    for (const box of await recipient.getByRole('checkbox', { name: /Confronta/ }).all()) await box.check()
    await expect(recipient.getByRole('region', { name: 'Tabella di confronto' }).getByRole('columnheader')).toHaveCount(4)
    await recipient.goto('/#/indirizzo-inesistente')
    await expect(recipient.getByRole('heading', { name: 'Pagina non trovata' })).toBeVisible()
  } finally {
    await other.close()
  }
})

test('avanza nella presentazione e scarica il PDF del quiz', async ({ page }) => {
  await page.goto('/#/presentazione')
  await expect(page.getByRole('heading', { name: 'Il problema', exact: true })).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { name: 'La cartiera', exact: true })).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { name: 'Il fermo', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Simula interruzione' }).click()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { name: 'Quale linea riparte prima?', exact: true })).toBeVisible()

  await page.keyboard.press('f')
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false)

  await page.goto('/#/academy/preparati')
  await page.getByRole('radio', { name: 'Un modello della fabbrica e delle sue dipendenze' }).check()
  await page.getByRole('radio', { name: 'Perché può aspettare un servizio o il proprio riavvio' }).check()
  await page.getByRole('radio', { name: 'Una stima basata su quantità e valore unitario' }).check()
  await page.getByRole('button', { name: 'Verifica le risposte' }).click()
  await page.getByLabel('Nome da stampare nell’attestato').fill('Persona dimostrativa')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Scarica attestato PDF' }).click()
  const file = await readFile(await (await download).path())
  expect(file.subarray(0, 5).toString()).toBe('%PDF-')
})

test('conserva la lingua della navigazione passando tra le pagine', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Lingua dell’interfaccia/ }).click()
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await page.getByRole('link', { name: 'History', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Simulation history' })).toBeVisible()
  await page.goto('/#/simulatore')
  await expect(page.getByRole('button', { name: 'Simulate an outage' })).toBeVisible()
  await expect(page.getByRole('option', { name: 'Backup unavailable' })).toHaveCount(1)
})

test('traduce integralmente i crediti e i link agli avvisi', async ({ page }) => {
  await page.goto('/#/crediti')
  await expect(page.getByRole('heading', { name: 'Progetto e demo' })).toBeVisible()
  await page.getByRole('button', { name: /Lingua dell’interfaccia/ }).click()
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Credits and licenses' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Project and demo' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Materials and software' })).toBeVisible()
  await expect(page.locator('main section[lang="en"]')).toHaveCount(2)
  await expect(page.getByText('Your browser stores simulation history', { exact: false })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Download the PDF font license notice' })).toHaveAttribute('href', './assets/report-font-license.txt')
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download third-party notices' }).click()
  expect((await download).suggestedFilename()).toBe('third-party-notices.txt')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Materials and software' })).toBeVisible()
  await page.getByRole('button', { name: /Interface language/ }).click()
  await page.getByRole('button', { name: 'Italiano', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Materiali e software' })).toBeVisible()
})

test('usa l’inglese nei percorsi interni e durante una simulazione', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Lingua dell’interfaccia/ }).click()
  await page.getByRole('button', { name: 'English', exact: true }).click()
  for (const [route, heading] of [
    ['builder', 'Choose a starting point'],
    ['storico', 'Simulation history'],
    ['officina', 'Choose an outage'],
    ['academy/digital-twin', 'One factory, two representations.'],
    ['academy/preparati', 'Final quiz'],
    ['challenge', 'Available tasks'],
    ['presentazione', 'The problem'],
  ]) {
    await page.goto('/#/' + route)
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  }

  await page.goto('/#/simulatore/tutorial')
  await expect(page.locator('.tutorial-card').getByRole('heading', { name: 'Choose an outage' })).toBeVisible()
  await page.getByRole('button', { name: 'Skip tutorial' }).click()
  await page.getByRole('button', { name: 'Simulate an outage' }).click()
  await expect(page.getByText('2 lines stopped.', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Compare recovery plans' }).click()
  await expect(page.getByRole('heading', { name: 'First restart', exact: true })).toBeVisible()
  await expect(page.getByText('Full recovery: 6 h 45 for both plans.', { exact: true })).toBeVisible()
})
