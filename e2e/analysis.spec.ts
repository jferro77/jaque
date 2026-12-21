import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

/** Partida corta (Ópera de Morphy, 33 jugadas): con sacrificios, así que pasa también por el repaso. */
const OPERA =
  'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#'.split(' ')

/** Mete partidas en la base de datos de la app (ya abierta) y ajusta la profundidad. */
async function seedGames(page: Page, ids: string[], depth: number, moves = OPERA) {
  await page.evaluate(
    async ({ ids, depth, moves }) => {
      const db = await new Promise<IDBDatabase>((ok, ko) => {
        const r = indexedDB.open('jaque')
        r.onsuccess = () => ok(r.result)
        r.onerror = () => ko(r.error)
      })
      const tx = db.transaction(['games', 'settings'], 'readwrite')
      ids.forEach((id, i) =>
        tx.objectStore('games').put({ id, source: 'lichess', playedAt: 1.7e12 + i, speed: 'rapid', white: 'Morphy', black: 'Duque', whiteRating: 1500, blackRating: 1500, userColor: 'white', result: '1-0', moves }),
      )
      tx.objectStore('settings').put({ key: 'analysis', value: { limit: 20, depth, depthChosen: true }, updatedAt: 1 })
      await new Promise((ok) => (tx.oncomplete = ok))
      db.close()
    },
    { ids, depth, moves },
  )
}

test('analiza una partida con varios motores y la clasifica', async ({ page }) => {
  const errors = watchErrors(page)
  await skipOnboarding(page)
  await page.goto('/')
  await settled(page)
  await seedGames(page, ['lichess:e2e'], 12)
  await page.goto('/?v=review&partida=lichess:e2e')
  await page.getByRole('button', { name: 'Analizar ahora' }).click()
  await expect(page.getByText(/Stockfish prof\. 12/)).toBeVisible({ timeout: 45_000 })
  errors.check()
})

test('se puede detener el análisis y volver a empezarlo', async ({ page }) => {
  const errors = watchErrors(page)
  await skipOnboarding(page)
  await page.goto('/')
  await settled(page)
  await seedGames(page, ['lichess:a', 'lichess:b', 'lichess:c'], 12)
  await page.goto('/?v=review')
  await page.getByRole('button', { name: 'Analizar 3' }).click()
  await page.getByRole('button', { name: 'Detener' }).click()
  await page.getByRole('button', { name: /^Analizar \d$/ }).click()
  await expect(page.getByTestId('analyzed-count')).toHaveText('3 de 3 analizadas', { timeout: 50_000 })
  errors.check()
})

test('si el motor no se puede descargar, avisa y deja reintentar', async ({ page }) => {
  await skipOnboarding(page)
  await page.goto('/')
  await settled(page)
  await seedGames(page, ['lichess:e2e'], 12)
  await page.route('**/engine/*.wasm', (r) => r.abort())
  await page.goto('/?v=review&partida=lichess:e2e')
  await page.getByRole('button', { name: 'Analizar ahora' }).click()
  await expect(page.getByText(/No se pudo cargar el motor/).first()).toBeVisible({ timeout: 20_000 })
  await page.unroute('**/engine/*.wasm')
  await page.getByRole('button', { name: 'Analizar ahora' }).click()
  await expect(page.getByText(/Stockfish prof\. 12/)).toBeVisible({ timeout: 45_000 })
})

// Medición a mano: BENCH=1 npx playwright test analysis --workers=1
test('medición: un motor frente a varios', async ({ page }) => {
  test.skip(!process.env.BENCH)
  test.setTimeout(900_000)
  const depth = Number(process.env.DEPTH ?? 16)
  const games = JSON.parse(readFileSync('scripts/fixtures/chesscom-reviews.json', 'utf8')).games as { moves: string[] }[]
  await page.addInitScript((c) => Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => c }), Number(process.env.CORES ?? 16))
  await skipOnboarding(page)
  await page.goto('/')
  await settled(page)
  for (const i of [0, 1, 2]) await seedGames(page, [`lichess:b${i}`], depth, games[i].moves)
  await page.goto('/?v=review')
  await page.getByRole('button', { name: 'Analizar 3' }).click()
  await expect(page.getByTestId('analyzed-count')).toHaveText('3 de 3 analizadas', { timeout: 850_000 })
  const perf = await page.evaluate(() => JSON.parse(localStorage.getItem('jaque:perf')!))
  console.log(process.env.CORES, depth, perf.games.map((g: { seconds: number; positions: number }) => `${g.seconds.toFixed(1)} s / ${g.positions}`).join(' · '))
})
