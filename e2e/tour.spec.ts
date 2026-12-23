import { expect, test, type Page } from '@playwright/test'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

const dialog = (page: Page) => page.getByTestId('tour').getByRole('dialog')
const QUICK = ['welcome', 'next', 'stats', 'plan', 'lessons', 'puzzles', 'play', 'openings', 'analysis', 'friends', 'tournament', 'progress', 'account', 'end']
const NEXT = /^(Vamos|Siguiente|Empezar|¡Listo!)$/

const SIZES = [
  ['móvil', { width: 375, height: 740 }],
  ['móvil pequeño', { width: 340, height: 600 }],
  ['escritorio', { width: 1280, height: 800 }],
] as const

/** La tarjeta cabe entera en la pantalla y no tapa la zona iluminada. Devuelve el problema, o ''. */
async function badLayout(page: Page, height: number, centred: boolean): Promise<string> {
  const card = (await dialog(page).boundingBox())!
  const width = await page.evaluate(() => document.documentElement.clientWidth)
  if (card.x < 0 || card.y < 0 || card.x + card.width > width || card.y + card.height > height) return `se sale: ${JSON.stringify(card)}`
  if (centred) return ''
  const holes = page.getByTestId('tour').locator(':scope > span')
  if (!(await holes.count())) return 'sin zona iluminada'
  const h = (await holes.first().boundingBox())!
  const apart = h.y + h.height <= card.y || card.y + card.height <= h.y || h.x + h.width <= card.x || card.x + card.width <= h.x
  return apart ? '' : `tapa la zona: ${JSON.stringify({ h, card })}`
}

for (const [name, size] of SIZES) {
  test(`tutorial corto: sale la primera vez, recorre la app y no se repite (${name})`, async ({ page }, info) => {
    const errors = watchErrors(page)
    await page.setViewportSize(size)
    await page.goto('/')
    await page.getByRole('button', { name: 'Saltar la introducción' }).click()
    for (const id of QUICK) {
      await expect(dialog(page)).toHaveAttribute('data-step', id)
      await page.waitForTimeout(900)
      await page.screenshot({ path: info.outputPath(`${id}.png`) })
      expect(await badLayout(page, size.height, id === 'welcome' || id === 'end'), id).toBe('')
      await dialog(page).getByRole('button', { name: NEXT }).click()
    }
    await expect(page.getByTestId('tour')).toHaveCount(0)
    await expect(page.getByTestId('home-continue')).toBeVisible()
    await page.reload()
    await settled(page)
    await expect(page.getByTestId('tour')).toHaveCount(0)
    errors.check()
  })

  test(`tutorial completo: todos los capítulos seguidos (${name})`, async ({ page }, info) => {
    test.setTimeout(150_000)
    const errors = watchErrors(page)
    await skipOnboarding(page)
    await page.setViewportSize(size)
    await page.goto('/?v=guide')
    await settled(page)
    await page.screenshot({ path: info.outputPath('00-guia.png'), fullPage: true })
    await page.getByRole('button', { name: 'Verlo todo seguido' }).click()
    await expect(dialog(page)).toBeVisible()
    const bad: string[] = []
    let n = 0
    while (await page.getByTestId('tour').count()) {
      const id = (await dialog(page).getAttribute('data-step'))!
      await page.waitForTimeout(800)
      await page.screenshot({ path: info.outputPath(`${String(++n).padStart(2, '0')}-${id}.png`) })
      const problem = await badLayout(page, size.height, false)
      if (problem) bad.push(`${id}: ${problem}`)
      await dialog(page).getByRole('button', { name: NEXT }).click()
      await expect(page.locator(`[data-step="${id}"]`)).toHaveCount(0)
    }
    expect(bad, bad.join('\n')).toEqual([])
    expect(n).toBeGreaterThan(45)
    // Vuelve a la guía con todo marcado.
    await expect(page.getByTestId('guide').getByText('10/10')).toBeVisible()
    errors.check()
  })
}

test('tutorial: se puede saltar, no molesta a quien ya usaba la app y va por capítulos', async ({ page }) => {
  await skipOnboarding(page)
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/')
  await settled(page)
  await expect(page.getByTestId('tour')).toHaveCount(0)
  // Desde «Más».
  await page.getByRole('button', { name: 'Más', exact: true }).click()
  await page.getByRole('button', { name: 'Ver el tutorial' }).click()
  const guide = page.getByTestId('guide')
  await guide.getByRole('button', { name: /^Torneo/ }).click()
  await expect(dialog(page)).toHaveAttribute('data-step', 'tournament-form')
  await dialog(page).getByRole('button', { name: 'Siguiente' }).click()
  await dialog(page).getByRole('button', { name: 'Paso anterior' }).click()
  await expect(dialog(page)).toHaveAttribute('data-step', 'tournament-form')
  // Saltar no lo da por visto; acabarlo, sí.
  await dialog(page).getByRole('button', { name: 'Saltar' }).click()
  await expect(guide.getByText('0/10')).toBeVisible()
  await guide.getByRole('button', { name: /^Torneo/ }).click()
  await dialog(page).getByRole('button', { name: 'Siguiente' }).click()
  await dialog(page).getByRole('button', { name: '¡Listo!' }).click()
  await expect(guide.getByText('1/10')).toBeVisible()
  await expect(guide.getByRole('button', { name: 'Seguir: Inicio' })).toBeVisible()
  // Desde Cuenta, y con Escape.
  await page.goto('/?v=account')
  await settled(page)
  await page.locator('main').getByRole('button', { name: /Ver el tutorial/ }).click()
  await guide.getByRole('button', { name: /^Puzzles/ }).click()
  await expect(dialog(page)).toHaveAttribute('data-step', 'puzzles-train')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('tour')).toHaveCount(0)
})
