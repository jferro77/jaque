import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { seedGames, settled, skipOnboarding, typeMove, watchErrors, type Seed } from './helpers.ts'

const guide = JSON.parse(readFileSync('src/content/guides/danes.json', 'utf8')) as { lines: { san: string }[] }
const es = (san: string) => san.replace(/[KQRBN]/g, (c) => ({ K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' })[c]!)

/** Practicar una apertura: qué dominas, el rival que se sale del guion y tus partidas (inventadas). */
const GAMES: Seed[] = [
  { id: 'lichess:una', source: 'lichess', moves: 'e4 e5 d4 exd4 c3 dxc3 h3 Nc6' },
  { id: 'lichess:dos', source: 'lichess', moves: 'e4 e5 d4 exd4 c3 dxc3 h3 d6' },
  { id: 'lichess:italiana', source: 'lichess', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 h3 Nf6 d3 d6' },
  { id: 'lichess:otra', source: 'lichess', moves: 'd4 d5 c4 e6 Nc3 Nf6' },
]

test.use({ viewport: { width: 375, height: 812 } })
test.beforeEach(async ({ page }) => {
  await skipOnboarding(page)
  await page.goto('/')
  await settled(page)
  await seedGames(page, GAMES)
})

const noScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)

/** Mete un repertorio del curso y aprende su primera línea por la pantalla. */
async function learnItalian(page: Page) {
  await page.goto('/?v=openings&rep=n1-w-italiana')
  await page.getByRole('button', { name: /^(Empezar|Start)$/ }).click()
  await expect(page).toHaveURL(/linea=/)
  const uci = new URL(page.url()).searchParams.get('linea')!.slice(2).split(' ')
  const bar = page.getByRole('progressbar').first()
  for (let i = 0; i < uci.length; i += 2) {
    await expect(bar).toHaveAttribute('aria-valuenow', String(i))
    await page.locator('input[type="text"], input:not([type])').last().fill(uci[i])
    await page.keyboard.press('Enter')
  }
  await expect(page.getByText(/¡Línea completada!|Line complete/)).toBeVisible()
  await page.waitForTimeout(500)
}

/** Juega una tanda de sorpresas entera: la buena si se sabe; si no, se falla y se juega la que dice el entrenador. */
async function playSurprises(page: Page) {
  const off = page.getByTestId('off-script')
  const next = page.getByTestId('surprise-next')
  const again = page.getByTestId('surprise-again')
  const follow = page.getByRole('button', { name: 'Seguir', exact: true })
  const hint = page.getByRole('button', { name: 'Pista' })
  let offs = 0
  for (let k = 0; k < 120; k++) {
    await expect(next.or(again).or(follow).or(hint).first()).toBeVisible({ timeout: 30_000 })
    if (await again.isVisible()) return offs
    if (await next.isVisible()) {
      await expect(page.getByTestId('surprise-score')).toHaveText(/^\d+\/\d+$/)
      await next.click()
    } else if (await follow.isVisible()) await follow.click()
    else if (await off.isVisible()) {
      offs++
      await typeMove(page, (await off.getAttribute('data-best'))!)
      await expect(follow).toBeVisible()
    } else {
      await typeMove(page, 'a3')
      // En jaque, a3 no vale: se aparta el rey a donde pueda (con el alfil en casa, f1 está ocupada).
      const illegal = page.getByText('no es una jugada legal')
      for (const king of ['Rf1', 'Re2', 'Rd2']) if (await illegal.isVisible()) await typeMove(page, king)
      await expect(illegal).toHaveCount(0)
      const say = page.getByText(/(Aquí se juega|es buena\. Aquí seguimos con) .+/)
      await page.waitForTimeout(700)
      if (!(await say.isVisible())) continue
      await typeMove(page, /(?:se juega|seguimos con) (\S+?)\. ?/.exec(`${await say.textContent()} `)![1])
      await expect(say).toHaveCount(0)
    }
  }
  throw new Error('La tanda no acaba')
}

test('la ficha de un repertorio: qué dominas, dónde te saliste y practicar justo eso', async ({ page }) => {
  const log = watchErrors(page)
  await learnItalian(page)
  await page.goto('/?v=openings')
  await settled(page)
  await page.getByTestId('open-sheet').click()
  await expect(page).toHaveURL(/rep=n1-w-italiana/)
  await expect(page.getByTestId('mastery-weak')).toContainText('1')
  await expect(page.getByTestId('mastery-solid')).toContainText('0')

  const mine = page.getByTestId('your-games')
  await expect(mine).toContainText('Te saliste en 1.')
  await expect(page.getByTestId('slip')).toHaveCount(1)
  await expect(page.getByTestId('slip')).toContainText('c3')
  expect(await noScroll(page)).toBe(true)
  await page.getByTestId('slip').getByRole('button', { name: 'Practicar' }).click()
  await expect(page).toHaveURL(/parte=m/)
  await typeMove(page, 'c3')
  await typeMove(page, 'd3')
  await typeMove(page, 'O-O')
  await expect(page.getByTestId('recall-score')).toHaveText('3/3')
  await page.goBack()
  await expect(page.getByTestId('rep-sheet')).toBeVisible()
  await page.getByTestId('slip').getByRole('button', { name: 'Ver la partida' }).click()
  await expect(page).toHaveURL(/partida=lichess/)
  log.check()
})

test('en la partida: dónde te saliste de tu apertura, y se vuelve a la partida', async ({ page }) => {
  const log = watchErrors(page)
  await learnItalian(page)
  await page.goto('/?v=review&partida=lichess:otra')
  await expect(page.getByRole('button', { name: '← Partidas' })).toBeVisible()
  await expect(page.getByTestId('game-slip')).toHaveCount(0)
  await page.goto('/?v=review&partida=lichess:italiana')
  const bar = page.getByTestId('game-slip')
  await expect(bar).toContainText('4.h3')
  await bar.getByRole('button', { name: 'Practicar' }).click()
  await expect(page).toHaveURL(/rep=n1-w-italiana/)
  await typeMove(page, 'c3')
  await page.goBack()
  await expect(bar).toBeVisible()
  log.check()
})

test('en una guía: las salidas repetidas van juntas y una tanda de sorpresas acaba con su resultado', async ({ page }) => {
  test.setTimeout(180_000)
  const log = watchErrors(page)
  await page.goto('/?v=openings&guia=danes')
  await page.getByTestId('depth-1').click()
  await expect(page.getByTestId('surprise-start')).toBeDisabled()
  await expect(page.getByTestId('slip')).toContainText('2 veces')
  await page.getByRole('button', { name: 'Empezar' }).click()
  const mine = guide.lines[0].san.split(' ').filter((_, i) => i % 2 === 0)
  for (const san of mine) {
    await typeMove(page, es(san))
    await page.getByRole('button', { name: 'Seguir', exact: true }).click()
  }
  await page.getByRole('button', { name: '¡Vamos!' }).click()
  for (const san of mine) await typeMove(page, es(san))
  await expect(page.getByTestId('part-done')).toBeVisible()
  await page.getByRole('button', { name: 'Volver a la guía' }).click()
  await expect(page.getByTestId('mastery-weak')).toContainText('1')
  await page.getByTestId('surprise-start').click()
  await expect(page).toHaveURL(/parte=sorpresa/)
  await playSurprises(page)
  await expect(page.getByRole('button', { name: 'Volver a la apertura' })).toBeVisible()
  await page.getByRole('button', { name: 'Volver a la apertura' }).click()
  await expect(page.getByTestId('mastery')).toBeVisible()
  log.check()
})

test('en inglés, la ficha y las partidas salen en inglés', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('jaque:lang', 'en'))
  await learnItalian(page)
  await page.goto('/?v=openings&rep=n1-w-italiana')
  await expect(page.getByTestId('mastery')).toBeVisible()
  await expect(page.getByTestId('your-games')).toBeVisible()
  await expect(page.locator('main')).not.toContainText(/[ñ¿¡]|partidas|línea|dominas|Principal|Caballos|Centro/)
  expect(await noScroll(page)).toBe(true)
})

test('una ficha que no existe lo dice', async ({ page }) => {
  await page.goto('/?v=openings&rep=nada')
  await expect(page.getByText('Esa apertura no existe')).toBeVisible()
})
