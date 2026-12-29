import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { settled, skipOnboarding, typeMove, watchErrors } from './helpers.ts'

interface Trap { id: string; title: string; after: string; bait: string; fall: string; dodge: string }
const trap = (guide: string, id: string) =>
  (JSON.parse(readFileSync(`src/content/guides/${guide}.json`, 'utf8')) as { traps: Trap[] }).traps.find((t) => t.id === id)!
const es = (san: string) => san.replace(/[KQRBN]/g, (c) => ({ K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' })[c]!)

test.use({ viewport: { width: 375, height: 812 } })
test.beforeEach(async ({ page }) => skipOnboarding(page))

const follow = (page: Page) => page.getByRole('button', { name: 'Seguir', exact: true })
const go = (page: Page, name = '¡Vamos!') => page.getByRole('button', { name }).click()

test('poner una trampa del Alien: el cebo, si pica, si no pica y de memoria', async ({ page }) => {
  const log = watchErrors(page)
  const t = trap('alien', 'dama-d4')
  await page.goto('/?v=openings&guia=alien')
  await page.getByTestId('depth-1').click()
  await page.getByRole('tab', { name: 'Trampas' }).click()
  await page.getByTestId(`part-t:${t.id}`).click()
  await expect(page).toHaveURL(/parte=t(:|%3A)dama-d4/)
  // Nunca se vende como la mejor jugada: se dice cuál es y lo que cuesta.
  await expect(page.getByTestId('trap-cost')).toContainText('Lo mejor aquí es')
  await expect(page.getByTestId('trap-look')).toContainText('no se sabe cuántos pican')
  await go(page, 'Poner la trampa')

  // El cebo y el castigo (los del rival los juega la app).
  const mine = [t.bait, ...t.fall.split(' ').filter((_, i) => i % 2)]
  for (const san of mine) {
    await typeMove(page, es(san))
    await follow(page).click()
  }
  await go(page)
  for (const san of t.dodge.split(' ').filter((_, i) => i % 2)) {
    await typeMove(page, es(san))
    await follow(page).click()
  }
  await go(page)
  for (const san of mine) await typeMove(page, es(san))
  await expect(page.getByTestId('part-done')).toBeVisible()
  await expect(page.getByText('¡Trampa lista!')).toBeVisible()
  await page.getByRole('button', { name: 'Volver a la guía' }).first().click()
  await expect(page.getByRole('tab', { name: 'Trampas' })).toHaveAttribute('aria-selected', 'true')

  // Ya es una línea más del repertorio.
  await page.goto('/?v=openings')
  await settled(page)
  await expect(page.locator('[data-tour="opening-mine"]')).toContainText(`Trampa: ${t.title}`)
  log.check()
})

test('una trampa que te ponen: se aprende a no picar', async ({ page }) => {
  const log = watchErrors(page)
  const t = trap('contra-alien', 'clavar-caballo')
  await page.goto(`/?v=openings&guia=contra-alien&parte=t:${t.id}`)
  await expect(page.getByTestId('trap-look')).toContainText(/Caen \d+ de cada 100/)
  await go(page, 'Aprender a no picar')
  await expect(page.getByTestId('trap-look')).toHaveCount(0)
  log.check()
})

test('«Poner trampas» en el buscador lleva a la trampa de su guía, y se vuelve a la lista', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings&buscar=trampas')
  const picks = page.getByTestId('trap-picks')
  await expect(picks.locator('li')).toHaveCount(6)
  await expect(picks).not.toContainText('{')
  await picks.getByRole('button', { name: /^Ver las \d+$/ }).first().click()
  await picks.getByTestId('trap-alien-t:dama-d4').click()
  await expect(page).toHaveURL(/guia=alien.*parte=t(:|%3A)dama-d4/)
  await expect(page.getByTestId('trap-cost')).toBeVisible()
  await page.goBack()
  await expect(picks).toBeVisible()
  log.check()
})
