import { expect, test, type Page } from '@playwright/test'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

const day = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
/** Azar fijo: siempre con blancas y la misma posición. */
const fixedLuck = (page: Page) => page.addInitScript(() => void (Math.random = () => 0.1))

/** Hace la primera de estas jugadas que sea legal. */
async function anyMove(page: Page, moves: string[]) {
  const input = page.getByLabel('Escribe tu jugada')
  const board = page.getByRole('img', { name: /^Tablero\./ })
  const before = await board.getAttribute('aria-label')
  for (const m of [...moves]) {
    moves.splice(moves.indexOf(m), 1)
    await input.fill(m)
    await input.press('Enter')
    await page.waitForTimeout(150)
    if ((await board.getAttribute('aria-label')) !== before) return
  }
  throw new Error('Ninguna jugada legal')
}

for (const [theme, mode] of [
  ['arcade', 'dark'],
  ['arcade', 'light'],
  ['cuaderno', 'dark'],
  ['cuaderno', 'light'],
] as const)
  test(`torneo de 960 a 5+3: se elige, manda en el plan y se juega con ese reloj (${theme} ${mode}, 375 px)`, async ({ page }, info) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)
    await skipOnboarding(page)
    await fixedLuck(page)
    await page.addInitScript(([t, m]) => {
      localStorage.setItem('jaque:theme', t)
      localStorage.setItem('jaque:mode', m)
    }, [theme, mode])
    await page.setViewportSize({ width: 375, height: 740 })
    await page.goto('/?v=tournament')
    await settled(page)
    const cup = page.getByTestId('tournament-page')
    const shot = async (name: string) => {
      await page.waitForTimeout(500)
      await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true })
      expect(await fits(page), name).toBe(true)
    }
    await cup.getByLabel('¿Qué torneo es?').fill('Open de 960')
    await cup.getByLabel('¿Qué día empieza?').fill(day(4))
    // Sin tocar nada más ya se puede crear.
    await expect(cup.getByRole('radio', { name: 'No lo sé' })).toBeChecked()
    await expect(cup.getByRole('button', { name: 'Crear mi plan' })).toBeEnabled()
    await cup.getByRole('radio', { name: 'Otro' }).click()
    await cup.getByLabel('Minutos').fill('0')
    await expect(cup.getByRole('button', { name: 'Crear mi plan' })).toBeDisabled()
    await shot('propio')
    await cup.getByRole('radio', { name: '5+3' }).click()
    await cup.getByRole('radio', { name: '960' }).click()
    await cup.getByRole('button', { name: 'Un día más' }).click()
    await shot('formulario')
    await cup.getByRole('button', { name: 'Crear mi plan' }).click()
    await expect(cup.getByTestId('cup-tags')).toHaveText('5+39602 días')
    await expect(cup.getByTestId('tournament-why')).toContainText('Salidas de 960')
    await expect(cup.getByTestId('tournament-days').getByRole('listitem')).toHaveCount(6)
    await shot('plan')

    // Otro normal y largo: el repertorio se mantiene por él.
    await cup.getByRole('button', { name: 'Añadir otro torneo' }).click()
    await cup.getByLabel('¿Qué torneo es?').fill('Provincial')
    await cup.getByLabel('¿Qué día empieza?').fill(day(20))
    await cup.getByRole('radio', { name: '90+30' }).click()
    await cup.getByRole('button', { name: 'Crear mi plan' }).click()
    await expect(cup.getByTestId('tournament-why')).toContainText('Tu repertorio se mantiene por Provincial.')
    await shot('dos')
    await page.goto('/')
    await settled(page)
    await expect(page.getByTestId('tournament-strip')).toContainText('960')
    await shot('inicio')

    // Deja a medias otra partida: al ir a la del torneo se elige.
    await page.goto('/?v=match')
    await settled(page)
    await page.getByRole('button', { name: '¡A jugar!' }).click()
    await expect(page.getByRole('button', { name: 'Rendirse' })).toBeVisible()
    await expect(page.getByTestId('game-clock')).toHaveCount(0)
    await page.goto('/?v=tournament')
    await settled(page)
    await page.getByRole('button', { name: 'Juega 2 partidas de 960 a 5+3' }).click()
    await page.getByRole('button', { name: /La del torneo/ }).click()
    await expect(page.getByRole('radio', { name: '960' })).toBeChecked()
    await expect(page.getByRole('radio', { name: '5+3' })).toBeChecked()
    await shot('jugar')
    await page.getByRole('radio', { name: 'Blancas' }).click()
    await page.getByRole('button', { name: '¡A jugar!' }).click()
    const clock = page.getByTestId('game-clock')
    await expect(clock).toHaveText('5:00')
    await expect(page.getByRole('button', { name: 'Pista' })).toHaveCount(0)
    await anyMove(page, ['a3', 'b3', 'h3'])
    await expect(clock).toHaveText(/^4:5/, { timeout: 15_000 })
    await shot('partida')
    // Al volver, el reloj sigue donde estaba.
    const left = await clock.innerText()
    await page.reload()
    await settled(page)
    await expect(clock).toHaveText(/^4:/)
    expect(left).toMatch(/^4:5/)
    errors.check()
  })

test('partida con reloj: al acabarse el tiempo, se pierde y se guarda con su ritmo', async ({ page }) => {
  const errors = watchErrors(page)
  await skipOnboarding(page)
  await fixedLuck(page)
  await page.goto('/?v=match&ritmo=1%2B0')
  await settled(page)
  await expect(page.getByRole('radio', { name: 'Otro' })).toBeChecked()
  await page.getByRole('radio', { name: 'Blancas' }).click()
  await page.getByRole('button', { name: '¡A jugar!' }).click()
  await anyMove(page, ['a3'])
  await expect(page.getByTestId('game-clock')).toHaveText('0:58', { timeout: 15_000 })
  // Se adelanta lo que queda en la partida guardada y se retoma.
  await page.addInitScript(() => {
    const c = JSON.parse(localStorage.getItem('jaque:play-current') ?? 'null')
    if (c?.time) localStorage.setItem('jaque:play-current', JSON.stringify({ ...c, time: { ...c.time, left: 1500 } }))
  })
  await page.reload()
  await expect(page.getByText('Se te acabó el tiempo.')).toBeVisible()
  await page.getByRole('button', { name: 'Ver análisis' }).click()
  await expect(page.getByText(/Bullet/).first()).toBeVisible()
  errors.check()
})

test('salida de 960: diez jugadas, tres preguntas y pantalla de fin', async ({ page }, info) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await skipOnboarding(page)
  await fixedLuck(page)
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/?v=start960')
  await settled(page)
  await page.screenshot({ path: info.outputPath('salida.png'), fullPage: true })
  const moves = ['e4', 'd3', 'Cf3', 'Cc3', 'Ce2', 'Cd2', 'Cb3', 'Cg3', 'O-O', 'O-O-O', 'a3', 'h3', 'g3', 'b3', 'c3', 'f3', 'a4', 'h4', 'b4', 'g4', 'c4', 'f4', 'd4', 'a5', 'h5', 'Rb1', 'Rh1', 'Ra1', 'Rf1', 'Rd1', 'Re1', 'Rc1', 'Rg1']
  const end = page.getByTestId('start960-end')
  for (let i = 0; i < 10 && !(await end.isVisible()); i++) {
    await expect(end.or(page.getByText('Tu turno')).first()).toBeVisible({ timeout: 20_000 })
    if (!(await end.isVisible())) await anyMove(page, moves)
  }
  await expect(end).toBeVisible({ timeout: 20_000 })
  await page.waitForTimeout(500)
  await page.screenshot({ path: info.outputPath('fin.png'), fullPage: true })
  expect(await fits(page)).toBe(true)
  const more = page.getByRole('button', { name: 'Ver resultado' })
  if (await more.isVisible()) {
    await more.click()
    await expect(page.getByRole('button', { name: 'Otra salida' })).toBeVisible()
    await page.waitForTimeout(1500)
    await page.screenshot({ path: info.outputPath('resultado.png'), fullPage: true })
  }
  errors.check()
})
