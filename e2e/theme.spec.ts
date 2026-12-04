import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = ['', 'simulatore', 'academy', 'builder', 'storico', 'challenge', 'presentazione', 'crediti', 'officina']

for (const width of [390, 1280]) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`pagine in ${scheme} a ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      const accessibilityIssues: unknown[] = []
      for (const route of pages) {
        await page.goto(route ? `/#/${route}` : '/')
        const theme = page.getByRole('button', { name: 'Alterna tema chiaro e scuro' })
        await expect(theme).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('data-theme', scheme)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        expect(await theme.evaluate(node => node === node.parentElement?.lastElementChild)).toBe(true)
        const navbar = page.locator('.site-header, .sim-header')
        await expect(navbar).toHaveCSS('background-color', scheme === 'light' ? 'rgb(255, 255, 255)' : route === 'simulatore' ? 'rgb(19, 26, 39)' : 'rgba(16, 18, 22, 0.973)')
        await page.evaluate(() => document.fonts.ready)
        const appearance = await navbar.screenshot({ scale: 'css' })
        await page.reload()
        await expect(theme).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        expect((await navbar.screenshot({ scale: 'css' })).equals(appearance), route || 'Home').toBe(true)

        if (width === 1280) {
          const { violations } = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze()
          accessibilityIssues.push(...violations.map(({ id, nodes }) => ({ route, id, targets: nodes.map(node => node.target) })))
        }
      }
      expect(accessibilityIssues).toEqual([])
    })
  }
}

test('il tema scelto resta durante la navigazione e si applica a un’altra scheda', async ({ context, page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/#/builder')
  const theme = page.getByRole('button', { name: 'Alterna tema chiaro e scuro' })
  const other = await context.newPage()
  await other.goto('/#/storico')
  await page.bringToFront()
  await theme.click()
  await page.getByText('Risorse', { exact: true }).click()
  await page.getByRole('link', { name: 'Academy', exact: true }).click()
  await expect(theme).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.site-header')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(other.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('la navbar resta opaca dal primo fotogramma dopo il cambio di tema e pagina', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' })
  await page.goto('/#/builder')
  await expect(page.getByRole('heading', { name: 'Factory Builder' })).toBeVisible()
  const frame = await page.evaluate(async () => {
    const original = document.querySelector<HTMLElement>('.site-header')!
    const toggle = original.querySelector<HTMLButtonElement>('.theme-toggle')!
    const rightEdge = toggle.getBoundingClientRect().right
    toggle.click()
    original.querySelector<HTMLAnchorElement>('a[href="#/academy"]')!.click()
    for (let frame = 0; frame < 60; frame++) {
      await new Promise(requestAnimationFrame)
      const next = document.querySelector<HTMLElement>('.site-header')
      if (!next || next === original) continue
      let opacity = 1
      for (let element: HTMLElement | null = next; element; element = element.parentElement) {
        opacity *= Number(getComputedStyle(element).opacity)
      }
      return {
        opacity,
        background: getComputedStyle(next).backgroundColor,
        rightEdgeDelta: next.querySelector('.theme-toggle')!.getBoundingClientRect().right - rightEdge,
      }
    }
    throw new Error('Navbar della pagina successiva non disponibile')
  })
  expect(frame).toEqual({ opacity: 1, background: 'rgb(255, 255, 255)', rightEdgeDelta: 0 })
})
