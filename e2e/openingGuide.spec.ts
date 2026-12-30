import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { settled, skipOnboarding, typeMove, watchErrors } from './helpers.ts'

interface Line { id: string; depth: number; name: string; san: string; from: number; mistake?: number }
const guide = JSON.parse(readFileSync('src/content/guides/danes.json', 'utf8')) as { lines: Line[] }
/** Jugada en español, como la escribe la gente (sin jaques ni capturas ambiguas: el campo las acepta). */
const es = (san: string) => san.replace(/[KQRBN]/g, (c) => ({ K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' })[c]!)
const line = (id: string) => guide.lines.find((l) => l.id === id)!
const mine = (l: Line, start: number, black = false) => l.san.split(' ').filter((_, i) => i > start && i % 2 === Number(black))

test.use({ viewport: { width: 375, height: 812 } })
test.beforeEach(async ({ page }) => skipOnboarding(page))

const follow = (page: Page) => page.getByRole('button', { name: 'Seguir', exact: true })

/** Juega una línea guiada y luego de memoria. */
async function learn(page: Page, l: Line, black = false) {
  for (const san of mine(l, l.from, black)) {
    await typeMove(page, es(san))
    await follow(page).click()
  }
  await page.getByRole('button', { name: '¡Vamos!' }).click()
  for (const san of mine(l, l.from, black)) await typeMove(page, es(san))
  await expect(page.getByTestId('part-done')).toBeVisible()
}

test('buscar «danés» lleva a la guía; se elige nivel, se aprende una respuesta y se sube sin perder nada', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings')
  await settled(page)
  await page.getByLabel('Buscar apertura').fill('danés')
  await page.getByTestId('guide-results').getByTestId('guide-danes').click()
  await expect(page).toHaveURL(/guia=danes/)
  await expect(page.getByTestId('guide-next')).toHaveCount(0)
  await page.getByTestId('depth-2').click()
  await expect(page.getByTestId('guide-progress')).toHaveText(/^0 de /)

  // La clavada 6…Ag4: castigo sin ayuda, pista y de memoria.
  await page.getByTestId('part-l:d6-bg4').click()
  await expect(page.getByText('¡Ag4 es un error! ¿Cómo lo castigas?')).toBeVisible()
  await learn(page, line('d6-bg4'))
  await expect(page.getByTestId('part-done')).toContainText('Siguiente')
  await page.getByRole('button', { name: 'Volver a la guía' }).click()
  await expect(page.getByTestId('guide-progress')).toHaveText(/^1 de /)

  await page.getByTestId('depth-3').click()
  await expect(page.getByTestId('guide-progress')).toHaveText(/^1 de /)

  // Está en el repertorio y el repaso de siempre cuenta el porqué de la guía.
  await page.goto('/?v=openings')
  await settled(page)
  const rep = page.locator('[data-tour="opening-mine"]')
  await expect(rep.getByText('Gambito danés')).toBeVisible()
  await rep.getByRole('button', { name: 'Aprender', exact: true }).click()
  await expect(page.getByTestId('move-note')).toContainText('Ocupas el centro')
  log.check()
})

test('la línea principal, el plan y lo que no debes hacer', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings&guia=danes')
  await page.getByTestId('depth-1').click()
  await page.getByRole('button', { name: 'Empezar' }).click()
  const main = guide.lines[0]
  // Desde el principio: la primera jugada también es tuya.
  await expect(page.getByText('Juega e4')).toBeVisible()
  for (const san of mine(main, -1)) {
    await typeMove(page, es(san))
    if (san === 'c3') await expect(page.getByText('Según el ordenador, te cuesta 0,4 de peón.')).toBeVisible()
    await follow(page).click()
  }
  await page.getByRole('button', { name: '¡Vamos!' }).click()
  for (const san of mine(main, -1)) await typeMove(page, es(san))
  await expect(page.getByTestId('part-done')).toBeVisible()

  await page.goto('/?v=openings&guia=danes&parte=p:dos')
  for (const m of ['Cd5', 'Cg3', 'Tad1', 'Tfe1']) {
    await expect(page.getByText(`Juega ${m}`)).toBeVisible()
    await typeMove(page, m)
    await follow(page).click()
  }
  await page.getByRole('button', { name: 'Juégalo contra el entrenador' }).click()
  await expect(page).toHaveURL(/v=play/)
  await page.goBack()

  await page.goto('/?v=openings&guia=danes&parte=a:mate')
  await page.getByRole('button', { name: 'Jugar la buena' }).click()
  await typeMove(page, 'Df3')
  await expect(page.getByText('Esa es la que no. Prueba con la flecha.')).toBeVisible()
  await typeMove(page, 'Cxc3')
  await follow(page).click()
  await expect(page.getByTestId('part-done')).toBeVisible()
  log.check()
})

test('«Castiga el error»: una tanda completa', async ({ page }) => {
  const log = watchErrors(page)
  const wrong = guide.lines.filter((l) => l.mistake !== undefined)
  await page.goto('/?v=openings&guia=danes')
  await page.getByTestId('depth-2').click()
  await page.getByRole('tab', { name: 'Castiga' }).click()
  await page.getByTestId('punish-start').click()
  await expect(page.getByTestId('guide-run')).toContainText('1 de 6')
  // No se sabe qué errores tocan: se falla a propósito y se juega la que dice el entrenador, hasta el final de la tanda.
  const hint = page.getByRole('button', { name: 'Pista' })
  const end = page.getByTestId('punish-again')
  for (let k = 0; k < 40; k++) {
    await expect(hint.or(end)).toBeVisible()
    if (await end.isVisible()) break
    await typeMove(page, 'a3')
    const say = page.getByText(/(Aquí se juega|es buena\. Aquí seguimos con) .+/)
    await expect(say).toBeVisible()
    await typeMove(page, /(?:se juega|seguimos con) (\S+?)\. ?/.exec(`${await say.textContent()} `)![1])
    await expect(say).toHaveCount(0)
  }
  expect(wrong.length).toBeGreaterThan(6)
  await expect(end).toBeVisible()
  log.check()
})

test('en inglés, la guía entera sale en inglés', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('jaque:lang', 'en'))
  await page.goto('/?v=openings&guia=danes')
  await expect(page.getByRole('heading', { name: 'Danish Gambit' })).toBeVisible()
  await page.getByTestId('depth-3').click()
  await expect(page.getByText('They take both pawns')).toBeVisible()
  await page.goto('/?v=openings&guia=no-existe')
  await expect(page.getByText('That guide does not exist')).toBeVisible()
})

for (const [query, id, name, risk] of [
  ['alien', 'alien', 'Alien Gambit', 'Alto'],
  ['sicilian', 'morra', 'Gambito Smith-Morra', 'Poco'],
  ['evans', 'evans', 'Gambito Evans', 'Poco'],
  ['scotch', 'escoces', 'Gambito escocés', 'Poco'],
  ['c33', 'rey', 'Gambito de Rey', 'Medio'],
  ['vienesa', 'viena', 'Gambito Viena', 'Poco'],
  ['siciliana', 'alapin', 'Siciliana Alapin', 'Poco'],
] as const)
  test(`buscar «${query}» lleva a la guía ${id}, con su ficha sincera y su línea principal`, async ({ page }) => {
    const log = watchErrors(page)
    await page.goto('/?v=openings')
    await settled(page)
    await page.getByLabel('Buscar apertura').fill(query)
    await page.getByTestId('guide-results').getByTestId(`guide-${id}`).click()
    await expect(page.getByRole('heading', { name })).toBeVisible()
    await page.getByTestId('depth-1').click()
    const card = page.getByTestId('honest-card')
    await expect(card).toContainText(risk)
    await expect(card).toContainText('partidas reales')

    const g = JSON.parse(readFileSync(`src/content/guides/${id}.json`, 'utf8')) as { lines: Line[] }
    await page.getByRole('button', { name: 'Empezar' }).click()
    for (const san of mine(g.lines[0], -1)) {
      await typeMove(page, es(san))
      if (id === 'alien' && san === 'Nxf7') await expect(page.getByText(/te cuesta 1,\d peones\./)).toBeVisible()
      await follow(page).click()
    }
    await page.getByRole('button', { name: '¡Vamos!' }).click()
    for (const san of mine(g.lines[0], -1)) await typeMove(page, es(san))
    await expect(page.getByTestId('part-done')).toBeVisible()
    log.check()
  })

test('del repertorio y de su línea a la guía a fondo, y su progreso no toca el del repertorio', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings&rep=n1-w-italiana')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await expect(page).toHaveURL(/linea=/)
  // La línea principal es de la Italiana: ahí se ofrece la suya, no la de la Siciliana.
  await expect(page.getByText('Aprender: juega la flecha')).toBeVisible()
  await expect(page.getByTestId('line-guide')).toContainText('Italiana')
  await page.goto('/?v=openings&rep=n1-w-italiana')
  await expect(page.getByTestId('rep-sheet').getByTestId('guide-alapin')).toBeVisible()
  await page.goto(`/?v=openings&linea=${encodeURIComponent('w:e2e4 c7c5 c2c3 d7d5 e4d5 d8d5 d2d4')}`)
  await page.getByTestId('line-guide').click()
  await expect(page).toHaveURL(/guia=alapin/)
  await page.getByTestId('depth-1').click()
  await page.getByTestId('part-l:dama').click()
  const l = load('alapin').lines.find((x) => x.id === 'dama')!
  await learn(page, l)
  await page.goto('/?v=openings')
  await settled(page)
  const rep = page.locator('[data-tour="opening-mine"]')
  await expect(rep.getByText('Siciliana Alapin')).toBeVisible()
  await expect(rep.getByText('Italiana (Giuoco Piano)')).toBeVisible()
  log.check()
})

interface Game { id: string; san: string; stops: { at: number; ask?: true }[] }
const load = (id: string) => JSON.parse(readFileSync(`src/content/guides/${id}.json`, 'utf8')) as { color: string; lines: Line[]; games: Game[] }

test('con negras: la guía del Stafford de principio a fin y un castigo', async ({ page }) => {
  const log = watchErrors(page)
  const g = load('stafford')
  const black = (san: string, from: number) => san.split(' ').filter((_, i) => i >= from && i % 2 === 1)
  await page.goto('/?v=openings&guia=stafford')
  await page.getByTestId('depth-1').click()
  await expect(page.getByTestId('honest-card')).toContainText('Alto')
  for (const l of [g.lines[0], g.lines.find((x) => x.mistake !== undefined && x.depth === 1)!]) {
    await page.goto(`/?v=openings&guia=stafford&parte=l:${l.id}`)
    await expect(page.locator('cg-container').first()).toBeVisible()
    await expect(page.locator('.cg-wrap.orientation-black')).toHaveCount(1)
    for (const san of black(l.san, l.from)) {
      await typeMove(page, es(san))
      await follow(page).click()
    }
    await page.getByRole('button', { name: '¡Vamos!' }).click()
    for (const san of black(l.san, l.from)) await typeMove(page, es(san))
    await expect(page.getByTestId('part-done')).toBeVisible()
  }
  log.check()
})

test('lo que te encuentras con 1…e5: de la búsqueda y del repertorio a su guía, y de una a otra', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings')
  await settled(page)
  await page.getByLabel('Buscar apertura').fill('apertura del alfil')
  await page.getByTestId('guide-results').getByTestId('guide-contra-alfil').click()
  await expect(page.getByRole('heading', { name: 'Contra la apertura del Alfil' })).toBeVisible()
  await page.getByTestId('depth-1').click()
  await expect(page.getByTestId('honest-card')).toContainText('Te lo juegan 11 de cada 100')
  await page.getByTestId('guide-after').getByTestId('guide-contra-vienesa').click()
  await expect(page).toHaveURL(/guia=contra-vienesa/)
  await page.getByTestId('depth-1').click()
  await expect(page.getByTestId('guide-after').getByTestId('guide-contra-viena')).toBeVisible()
  // Un castigo, con negras: la horquilla y el peón de g2.
  const l = load('contra-alfil').lines.find((x) => x.id === 'fork-nc3')!
  await page.goto(`/?v=openings&guia=contra-alfil&parte=l:${l.id}`)
  await expect(page.locator('.cg-wrap.orientation-black')).toHaveCount(1)
  const black = l.san.split(' ').filter((_, i) => i >= l.from && i % 2 === 1)
  for (const san of black) {
    await typeMove(page, es(san))
    await follow(page).click()
  }
  await page.getByRole('button', { name: '¡Vamos!' }).click()
  for (const san of black) await typeMove(page, es(san))
  await expect(page.getByTestId('part-done')).toBeVisible()
  await page.goto('/?v=openings&rep=n1-e4-doscaballos')
  await expect(page.getByTestId('rep-sheet').getByTestId('guide-contra-alfil')).toBeVisible()
  await expect(page.getByTestId('rep-sheet').getByTestId('guide-contra-vienesa')).toBeVisible()
  log.check()
})

test('la Italiana con blancas y con negras se encuentra y enlaza las demás', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings')
  await settled(page)
  await page.getByLabel('Buscar apertura').fill('italiana')
  for (const id of ['italiana', 'doscaballos', 'piano']) await expect(page.getByTestId('guide-results').getByTestId(`guide-${id}`)).toBeVisible()
  await page.getByTestId('guide-results').getByTestId('guide-doscaballos').click()
  await expect(page.getByRole('heading', { name: 'Dos Caballos', exact: true })).toBeVisible()
  await page.getByTestId('depth-1').click()
  await expect(page.getByTestId('guide-after').getByTestId('guide-contra-alfil')).toBeVisible()
  log.check()
})

test('con 1.d4: el Rehusado se encuentra buscando «gambito de dama»', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings')
  await settled(page)
  await page.getByLabel('Buscar apertura').fill('gambito de dama')
  await page.getByTestId('guide-results').getByTestId('guide-qgd').click()
  await expect(page.getByRole('heading', { name: 'Gambito de Dama Rehusado', exact: true })).toBeVisible()
  log.check()
})

for (const [title, list] of [
  ['Caro-Kann, Escandinava, Escocesa, Española y Berlinesa', [
    ['caro kann', 'caro', 'Caro-Kann', 'contra-alien'],
    ['escandinava', 'escandinava', 'Escandinava', 'caro'],
    ['escocesa', 'escocesa', 'Escocesa', 'escoces'],
    ['española', 'espanola', 'Española', 'italiana'],
    ['berlinesa', 'berlinesa', 'Española: Berlinesa', 'doscaballos'],
  ]],
  ['las Sicilianas, con blancas y con negras', [
    ['kan', 'kan', 'Siciliana Kan', 'antisiciliana'],
    ['taimanov', 'taimanov', 'Siciliana Taimanov', 'antisiciliana'],
    ['dragón', 'dragon', 'Siciliana Dragón', 'antisiciliana'],
    ['najdorf', 'najdorf', 'Siciliana Najdorf', 'antisiciliana'],
    ['siciliana abierta', 'abierta', 'Siciliana abierta', 'alapin'],
    ['antisicilianas', 'antisiciliana', 'Contra las antisicilianas', 'contra-morra'],
  ]],
] as const) test(`${title}: buscar su nombre las pone primero, y enlazan las suyas`, async ({ page }) => {
  const log = watchErrors(page)
  for (const [query, id, name, also] of list) {
    await page.goto('/?v=openings')
    await settled(page)
    await page.getByLabel('Buscar apertura').fill(query)
    const first = page.getByTestId('guide-results').locator('[data-testid^="guide-"]').first()
    await expect(first).toHaveAttribute('data-testid', `guide-${id}`)
    await first.click()
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
    await page.getByTestId('depth-1').click()
    await expect(page.getByTestId('guide-after').getByTestId(`guide-${also}`)).toBeVisible()
  }
  log.check()
})

// Una prueba por guía: aprender la línea entera es lento, y así van a la vez.
for (const [id, rep, black] of [
  ['italiana', 'n1-w-italiana', false], ['doscaballos', 'n3-e4-doscaballos', true], ['piano', 'n1-e4-piano', true],
  ['londres', 'n2-w-londres', false], ['qgd', 'n1-d4-qgd', true],
  ['caro', 'n3-e4-caro', true], ['escandinava', 'n2-e4-escandinava', true], ['escocesa', 'n1-w-escocesa', false],
  ['espanola', 'n4-w-espanola', false], ['berlinesa', 'n5-e4-berlinesa', true],
  ['kan', 'n4-e4-kan', true], ['taimanov', 'n4-e4-taimanov', true],
  ['dragon', 'n5-e4-dragon', true], ['najdorf', 'n5-e4-najdorf', true], ['abierta', 'n5-w-espanola', false],
] as const)
  test(`${id}: se aprende su línea principal, con su color, y está unida a su repertorio`, async ({ page }) => {
    const log = watchErrors(page)
    await page.goto(`/?v=openings&guia=${id}`)
    await page.getByTestId('depth-1').click()
    await expect(page.getByTestId('honest-card')).toBeVisible()
    const l = load(id).lines[0]
    await page.goto(`/?v=openings&guia=${id}&parte=l:${l.id}`)
    await expect(page.locator(`.cg-wrap.orientation-${black ? 'black' : 'white'}`)).toHaveCount(1)
    await learn(page, { ...l, from: -1 }, black)
    await page.goto(`/?v=openings&rep=${rep}`)
    // La guía de su propia apertura va la primera (la abierta comparte repertorio con la Española).
    if (id === 'abierta') await expect(page.getByTestId('rep-sheet').getByTestId('guide-abierta')).toBeVisible()
    else await expect(page.getByTestId('rep-sheet').getByTestId(/^guide-/).first()).toHaveAttribute('data-testid', `guide-${id}`)
    log.check()
  })

test('las guías van por pestañas: pocas de un vistazo, todas con un botón, y se acuerda de la tuya', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings')
  await settled(page)
  const tiles = page.locator('[data-tour="opening-guides"] li')
  await expect(tiles).toHaveCount(6)
  await page.getByTestId('guides-all').click()
  await expect(tiles).toHaveCount(9)
  await page.getByRole('tab', { name: 'Contra 1.d4' }).click()
  await expect(tiles).toHaveCount(6)
  for (const id of ['qgd', 'eslava', 'nimzo', 'indiadama', 'indiarey', 'grunfeld']) await expect(page.getByTestId(`guide-${id}`)).toBeVisible()
  await page.getByTestId('guide-grunfeld').click()
  await expect(page).toHaveURL(/guia=grunfeld/)
  await page.goBack()
  await expect(page.getByRole('tab', { name: 'Contra 1.d4' })).toHaveAttribute('aria-selected', 'true')
  log.check()
})

test('defenderse: del gambito a su defensa y vuelta, y se aprende la respuesta', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings')
  await settled(page)
  await page.getByRole('tab', { name: 'Gambitos' }).click()
  await expect(page.getByTestId('guide-defences').locator('li')).toHaveCount(8)
  await page.goto('/?v=openings&guia=alien')
  await page.getByTestId('depth-1').click()
  await page.getByTestId('guide-other-side').click()
  await expect(page).toHaveURL(/guia=contra-alien/)
  await expect(page.getByRole('heading', { name: 'Contra el Alien Gambit' })).toBeVisible()
  await page.getByTestId('depth-1').click()
  await expect(page.getByTestId('honest-card')).toContainText('Te lo juegan')
  await expect(page.getByTestId('guide-other-side')).toContainText('¿Y jugarlo tú?')

  // Con blancas también: contra el Stafford.
  const l = load('contra-stafford').lines[0]
  await page.goto(`/?v=openings&guia=contra-stafford&parte=l:${l.id}`)
  await learn(page, { ...l, from: -1 })
  await page.goto('/?v=openings')
  await settled(page)
  await expect(page.locator('[data-tour="opening-mine"]').getByText('Contra el Stafford', { exact: true })).toBeVisible()
  log.check()
})

for (const id of ['morra', 'contra-viena']) test(`una partida comentada (${id}): se ve, se busca la jugada clave y queda hecha`, async ({ page }) => {
  const log = watchErrors(page)
  const g = load(id)
  const game = g.games.find((x) => x.stops.some((s) => s.ask))!
  const sans = game.san.split(' ')
  await page.goto(`/?v=openings&guia=${id}`)
  await page.getByTestId('depth-1').click()
  await page.getByRole('tab', { name: 'Partidas' }).click()
  await page.getByTestId(`part-j:${game.id}`).click()
  await expect(page.getByTestId('game-where')).toBeVisible()
  let first = true
  await page.getByRole('button', { name: 'Ver la partida' }).click()
  for (const s of game.stops) {
    // Un segundo toque adelanta hasta la parada.
    if (s.ask) {
      const hint = page.getByRole('button', { name: 'Pista' })
      await expect(hint.or(follow(page))).toBeVisible()
      if (!(await hint.isVisible())) await follow(page).click()
      await expect(hint).toBeVisible()
      if (first) {
        await typeMove(page, g.color === 'white' ? 'a3' : 'a6')
        await expect(page.getByText(/En la partida se jugó/)).toBeVisible()
        first = false
      }
      await typeMove(page, es(sans[s.at]))
    } else if (s !== game.stops.at(-1)) {
      if (!game.stops.some((x) => x.ask && x.at === s.at - 1)) await follow(page).click()
      await expect(page.getByRole('button', { name: 'Atrás', exact: true })).toBeVisible()
      await follow(page).click()
    }
  }
  if (!(await page.getByTestId('game-done').isVisible())) await follow(page).click()
  await expect(page.getByTestId('game-done')).toBeVisible()
  await page.getByRole('button', { name: 'Volver a la guía' }).first().click()
  await page.getByRole('tab', { name: 'Partidas' }).click()
  await expect(page.getByTestId(`part-j:${game.id}`).getByRole('img', { name: 'Hecha' })).toBeVisible()
  log.check()
})
