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

  // Fase 8: momentos clave, «¿Por qué?» y flechas con su leyenda.
  await page.getByRole('region', { name: 'Momentos clave' }).getByRole('button').first().click()
  await expect(page.locator('.g-why')).toBeVisible()
  // El detalle de la explicación va plegado.
  const more = page.getByTestId('why-more')
  await expect(more.getByText(/El motor seguiría/)).toBeHidden()
  await more.getByText('Más detalles').click()
  await expect(more.getByText(/El motor seguiría/)).toBeVisible()
  // Guía: las 12 clases, cada una con su tablero a tamaño completo y la clase que da la app.
  await page.getByRole('button', { name: 'Las 12 clases' }).click()
  const guide = page.getByRole('dialog', { name: 'Las 12 clases' })
  const classes = guide.getByRole('group', { name: 'Clases' }).getByRole('button')
  await expect(classes).toHaveCount(12)
  for (const b of await classes.all()) {
    await b.click()
    await expect(guide.getByTestId('guide-class')).toHaveText((await b.getByRole('img').getAttribute('aria-label'))!)
  }
  await expect(guide.getByRole('list', { name: 'Flechas' }).getByRole('listitem')).toHaveText(['Amenaza'])
  const [wrap, board] = [await guide.locator('.cg-wrap').boundingBox(), await guide.locator('cg-board').boundingBox()]
  expect(Math.abs(wrap!.width - board!.width)).toBeLessThan(10)
  await page.keyboard.press('Escape')
  await expect(guide).toBeHidden()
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

/** Lee de la base de datos de la app la revisión y las evaluaciones guardadas de una partida. */
const stored = (page: Page, id: string) =>
  page.evaluate(async (id) => {
    const db = await new Promise<IDBDatabase>((ok, ko) => {
      const r = indexedDB.open('jaque')
      r.onsuccess = () => ok(r.result)
      r.onerror = () => ko(r.error)
    })
    const get = (table: string) =>
      new Promise<Record<string, unknown> | undefined>((ok) => {
        const r = db.transaction(table).objectStore(table).get(id)
        r.onsuccess = () => ok(r.result)
      })
    const out = { review: await get('reviews'), evals: await get('gameEvals') }
    db.close()
    return out
  }, id)

test('en lote o sola, con seis motores o con dos, da lo mismo; y se reclasifica sin motor', async ({ browser }) => {
  const analyse = async (cores: number, ids: string[]) => {
    const page = await (await browser.newContext({ serviceWorkers: 'block' })).newPage()
    const errors = watchErrors(page)
    await page.addInitScript((c) => Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => c }), cores)
    await skipOnboarding(page)
    await page.goto('/')
    await settled(page)
    await seedGames(page, ids, 11)
    await page.goto('/?v=review')
    await page.getByRole('button', { name: /^Analizar/ }).first().click()
    await expect(page.getByTestId('analyzed-count')).toHaveText(`${ids.length} de ${ids.length} analizadas`, { timeout: 50_000 })
    errors.check()
    return page
  }
  // La más reciente se analiza primero: «lichess:x» va detrás de otra partida en el lote.
  const [batch, alone] = await Promise.all([analyse(16, ['lichess:x', 'lichess:y']), analyse(5, ['lichess:x'])])
  const [a, b] = [await stored(batch, 'lichess:x'), await stored(alone, 'lichess:x')]
  expect(a.evals).toEqual(b.evals)
  expect({ ...a.review, analyzedAt: 0 }).toEqual({ ...b.review, analyzedAt: 0 })

  // Como si se hubiera analizado con reglas de otra versión: al abrir la app se pone al día, sin descargar el motor.
  await alone.evaluate(async (review) => {
    const db = await new Promise<IDBDatabase>((ok) => {
      const r = indexedDB.open('jaque')
      r.onsuccess = () => ok(r.result)
    })
    const tx = db.transaction('reviews', 'readwrite')
    tx.objectStore('reviews').put({ ...review, version: 1, moves: (review.moves as object[]).map((m) => ({ ...m, cls: 'good' })) })
    await new Promise((ok) => (tx.oncomplete = ok))
    db.close()
    localStorage.removeItem('jaque:review-rules')
  }, b.review!)
  await alone.route('**/engine/**', (r) => r.abort())
  await alone.goto('/')
  await expect.poll(async () => (await stored(alone, 'lichess:x')).review).toEqual(b.review)
})

test('abrir la app con partidas antiguas: la que tiene evaluaciones se pone al día y la otra espera a que la rehagas', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.setViewportSize({ width: 375, height: 740 })
  await skipOnboarding(page)
  await page.goto('/')
  await settled(page)
  await seedGames(page, ['lichess:evals', 'lichess:sin'], 10)
  await page.goto('/?v=review')
  await page.getByRole('button', { name: 'Analizar 2' }).click()
  await expect(page.getByTestId('analyzed-count')).toHaveText('2 de 2 analizadas', { timeout: 50_000 })
  const now = (await stored(page, 'lichess:evals')).review!
  // Como las dejaba una versión anterior: 1.e4 como error grave con su ejercicio, sin motivos y, una, sin evaluaciones.
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((ok) => {
      const r = indexedDB.open('jaque')
      r.onsuccess = () => ok(r.result)
    })
    const tx = db.transaction(['reviews', 'gameEvals', 'mistakes', 'cards', 'achievements'], 'readwrite')
    for (const id of ['lichess:evals', 'lichess:sin']) {
      const q = tx.objectStore('reviews').get(id)
      q.onsuccess = () =>
        tx.objectStore('reviews').put({ ...q.result, version: 4, moves: q.result.moves.map((m: object, i: number) => ({ ...m, reason: undefined, cls: i ? 'good' : 'blunder' })) })
      tx.objectStore('mistakes').put({ id: `${id}#0`, gameId: id, ply: 0, fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', color: 'white', best: 'd2d4', bestPv: ['d2d4'], played: 'e2e4', cls: 'blunder', themes: [], phase: 'opening', createdAt: 1 })
    }
    tx.objectStore('gameEvals').delete('lichess:sin')
    tx.objectStore('achievements').put({ id: 'accuracy-3', at: 1 })
    await new Promise((ok) => (tx.oncomplete = ok))
    db.close()
    localStorage.removeItem('jaque:review-rules')
  })
  let engine = 0
  await page.route('**/engine/**', (r) => (engine++, r.continue()))
  await page.goto('/?v=review&partida=lichess:sin')
  await expect.poll(async () => (await stored(page, 'lichess:evals')).review).toEqual(now)
  const redo = page.getByTestId('analyze-card').getByRole('button', { name: 'Rehacer el análisis' })
  await expect(redo).toBeVisible()
  await expect(page.getByRole('region', { name: 'Momentos clave' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('antigua.png'), fullPage: true })
  expect((await stored(page, 'lichess:sin')).review!.version).toBe(4)
  const drills = () =>
    page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((ok) => {
        const r = indexedDB.open('jaque')
        r.onsuccess = () => ok(r.result)
      })
      const q = db.transaction('mistakes').objectStore('mistakes').getAllKeys()
      await new Promise((ok) => (q.onsuccess = ok))
      db.close()
      return q.result
    })
  expect(await drills()).not.toContain('lichess:evals#0')
  expect(await drills()).toContain('lichess:sin#0')
  // El logro ya ganado sigue ahí.
  await page.goto('/?v=achievements')
  await page.getByRole('button', { name: /Como un motor/ }).first().click()
  await expect(page.getByText(/Conseguido el/)).toBeVisible()
  expect(engine).toBe(0)
  // Al rehacerla a mano sale igual que la otra (misma partida) y sin el aviso.
  await page.goto('/?v=review&partida=lichess:sin')
  await redo.click()
  await expect(redo).toBeHidden({ timeout: 45_000 })
  // El botón se esconde al empezar, no al acabar: con el ordenador cargado, el análisis tarda más de 10 s.
  await expect.poll(async () => (await stored(page, 'lichess:sin')).review?.version, { timeout: 45_000 }).toBe(now.version)
  await expect.poll(drills).not.toContain('lichess:sin#0')
  errors.check()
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
