import { expect, test } from '@playwright/test'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

const SHOTS = process.env.SHOTS

test('Análisis: flecha con la mejor jugada, y colocar las piezas a mano', async ({ page }) => {
  const errors = watchErrors(page)
  await skipOnboarding(page)
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/?v=analysis')
  await settled(page)

  // Una mejor jugada de caballo clara (mate de la coz): la flecha sale en L y se va al apagar el motor.
  await page.getByLabel('Pegar PGN o FEN').fill('6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1')
  await page.getByRole('button', { name: 'Cargar' }).click()
  await expect(page.locator('.knight-arrow')).toHaveCount(1, { timeout: 30_000 })
  await expect(page.getByText('Mejor jugada:')).toContainText('Cf7#')
  if (SHOTS) await page.waitForTimeout(400)
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/flecha.png` })
  await page.getByRole('button', { name: 'Apagar motor' }).click()
  await expect(page.locator('.knight-arrow')).toHaveCount(0)

  // Editor: vaciar, poner tocando y poner arrastrando.
  await page.getByRole('button', { name: 'Colocar piezas' }).click()
  await page.getByRole('button', { name: 'Vaciar' }).click()
  await page.getByRole('button', { name: 'torre (blancas)' }).click()
  await page.getByRole('button', { name: 'a7', exact: true }).click()
  const done = page.getByRole('button', { name: 'Ver la mejor jugada' })
  await expect(done).toBeEnabled()
  // Una torre que ya da jaque al rey negro, y les toca a las blancas: no vale.
  await page.getByRole('button', { name: 'a8', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('cambia el turno')
  await expect(done).toBeDisabled()
  await page.getByRole('button', { name: 'a8: torre (blancas)' }).click()
  await expect(done).toBeEnabled()
  await page.getByRole('button', { name: 'Mover piezas' }).click()

  const board = (await page.locator('.cg-wrap:not(.piece-icon)').boundingBox())!
  const center = (sq: string) => [board.x + ((sq.charCodeAt(0) - 96.5) * board.width) / 8, board.y + ((8.5 - Number(sq[1])) * board.height) / 8] as const
  const rook = (await page.getByRole('button', { name: 'torre (blancas)' }).boundingBox())!
  await page.mouse.move(rook.x + 20, rook.y + 20)
  await page.mouse.down()
  await page.mouse.move(...center('c4'), { steps: 5 })
  await page.mouse.move(...center('b1'), { steps: 5 })
  await page.mouse.up()
  // Mover una pieza ya puesta: el rey de e1 a h1 (sin enrocar), y sacar otra del tablero la quita.
  await page.mouse.move(...center('e1'))
  await page.mouse.down()
  await page.mouse.move(...center('h1'), { steps: 5 })
  await page.mouse.up()
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/editor.png` })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

  await done.click()
  // Torres en a7 y b1, rey en h1: Tb8 es mate.
  await expect(page.getByText('Mejor jugada:')).toContainText('Tb8#', { timeout: 30_000 })
  await expect(page.locator('.cg-shapes line')).not.toHaveCount(0)
  await expect(page.locator('.cg-wrap').first()).toBeInViewport({ ratio: 0.9 })
  if (SHOTS) await page.waitForTimeout(400)
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/montada.png` })
  errors.check()
})
