import { expect, test, type Page } from '@playwright/test'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

const dialog = (page: Page) => page.getByTestId('tour').getByRole('dialog')
const IDS = ['welcome', 'next', 'stats', 'plan', 'lessons', 'puzzles', 'play', 'openings', 'analysis', 'progress', 'account', 'end']

for (const [name, size] of [
  ['móvil', { width: 375, height: 740 }],
  ['móvil pequeño', { width: 340, height: 600 }],
  ['escritorio', { width: 1280, height: 800 }],
] as const)
  test(`tutorial: sale la primera vez, recorre la app y no se repite (${name})`, async ({ page }, info) => {
    const errors = watchErrors(page)
    await page.setViewportSize(size)
    await page.goto('/')
    await page.getByRole('button', { name: 'Saltar la introducción' }).click()
    for (const id of IDS) {
      await expect(dialog(page)).toHaveAttribute('data-step', id)
      await page.waitForTimeout(900)
      await page.screenshot({ path: info.outputPath(`${id}.png`) })
      // La tarjeta cabe entera en la pantalla y no tapa la zona iluminada.
      const card = (await dialog(page).boundingBox())!
      expect(card.x).toBeGreaterThanOrEqual(0)
      expect(card.y).toBeGreaterThanOrEqual(0)
      expect(card.x + card.width).toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth))
      expect(card.y + card.height).toBeLessThanOrEqual(size.height)
      const holes = page.getByTestId('tour').locator(':scope > span')
      if (id !== 'welcome' && id !== 'end') {
        const h = (await holes.first().boundingBox())!
        const apart = h.y + h.height <= card.y || card.y + card.height <= h.y || h.x + h.width <= card.x || card.x + card.width <= h.x
        expect(apart, `${id}: ${JSON.stringify({ h, card })}`).toBe(true)
      }
      await dialog(page).getByRole('button', { name: /^(Vamos|Siguiente|Empezar a entrenar)$/ }).click()
    }
    await expect(page.getByTestId('tour')).toHaveCount(0)
    await expect(page.getByTestId('home-continue')).toBeVisible()
    await page.reload()
    await settled(page)
    await expect(page.getByTestId('tour')).toHaveCount(0)
    errors.check()
  })

test('tutorial: se puede saltar, no molesta a quien ya usaba la app y se vuelve a ver', async ({ page }) => {
  await skipOnboarding(page)
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/')
  await settled(page)
  await expect(page.getByTestId('tour')).toHaveCount(0)
  // Desde «Más».
  await page.getByRole('button', { name: 'Más', exact: true }).click()
  await page.getByRole('button', { name: 'Ver el tutorial' }).click()
  await dialog(page).getByRole('button', { name: 'Vamos' }).click()
  await dialog(page).getByRole('button', { name: 'Paso anterior' }).click()
  await expect(dialog(page)).toHaveAttribute('data-step', 'welcome')
  await dialog(page).getByRole('button', { name: 'Saltar' }).click()
  await expect(page.getByTestId('tour')).toHaveCount(0)
  // Desde Cuenta, y con Escape.
  await page.goto('/?v=account')
  await settled(page)
  await page.locator('main').getByRole('button', { name: /Ver el tutorial/ }).click()
  await expect(dialog(page)).toHaveAttribute('data-step', 'welcome')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('tour')).toHaveCount(0)
})
