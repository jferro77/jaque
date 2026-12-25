import { expect, test, type Page } from '@playwright/test'
import { settled, skipOnboarding, typeMove, watchErrors } from './helpers.ts'

type Seed = { id: string; moves: string; userColor?: 'white' | 'black'; source?: string; opening?: string }

/** Mete partidas sin analizar en la base de datos de la app (ya abierta). */
async function seed(page: Page, games: Seed[]) {
  await page.evaluate(async (games) => {
    const db = await new Promise<IDBDatabase>((ok, ko) => {
      const r = indexedDB.open('jaque')
      r.onsuccess = () => ok(r.result)
      r.onerror = () => ko(r.error)
    })
    const tx = db.transaction('games', 'readwrite')
    games.forEach((g, i) =>
      tx.objectStore('games').put({ source: 'chesscom', speed: 'rapid', white: 'Ana', black: 'Luis', whiteRating: 1500, blackRating: 1500, userColor: 'white', result: '1-0', playedAt: 1.7e12 - i, ...g, moves: g.moves.split(' ') }),
    )
    await new Promise((ok) => (tx.oncomplete = ok))
    db.close()
  }, games)
}

const GAMES: Seed[] = [
  { id: 'chesscom:italiana', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6', opening: 'Italian Game Giuoco Piano' },
  { id: 'jaque:siciliana', source: 'jaque', userColor: 'black', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6' },
  { id: 'lichess:grob', source: 'lichess', moves: 'g4 d5 h3 e5' },
  { id: 'chesscom:otra', moves: 'Kd4 Kd6 Ke4' },
]

test.beforeEach(async ({ page }) => {
  await skipOnboarding(page)
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await settled(page)
  await seed(page, GAMES)
})

test('la lista dice la apertura de cada partida y se filtra por ella', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/?v=review')
  const names = page.getByTestId('row-opening')
  await expect(names).toHaveText(['Apertura Italiana', 'Defensa Siciliana', 'Apertura Grob'])
  await page.getByLabel('Filtrar por apertura').selectOption('Defensa Siciliana')
  await expect(names).toHaveText(['Defensa Siciliana'])
  // Al abrir la partida y volver, el filtro sigue.
  await names.click()
  await expect(page.getByTestId('game-opening')).toHaveText(/^Defensa Siciliana: .*Najdorf/)
  await page.getByRole('button', { name: '← Partidas' }).click()
  await expect(names).toHaveText(['Defensa Siciliana'])
  errors.check()
})

test('con línea del curso: se aprende, se añade al repertorio y se sigue jugando', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/?v=review&partida=chesscom:italiana')
  await page.getByRole('button', { name: /Practicar/ }).click()
  await page.getByTestId('opening-line').click()
  await expect(page.getByText('Aprender: juega la flecha')).toBeVisible()
  const uci = new URL(page.url()).searchParams.get('linea')!.slice(2).split(' ')
  for (let i = 0; i < uci.length; i += 2) {
    await expect(page.getByRole('progressbar', { name: 'Progreso de la línea' })).toHaveAttribute('aria-valuenow', String(i))
    await typeMove(page, uci[i])
  }
  await expect(page.getByText('¡Línea completada!')).toBeVisible()
  await page.getByRole('button', { name: 'Añadir a mi repertorio' }).click()
  await expect(page.getByRole('button', { name: 'Añadir a mi repertorio' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Seguir jugando' }).click()
  await expect(page.getByLabel('Escribe tu jugada')).toBeVisible()
  await page.getByRole('button', { name: 'Volver' }).first().click()
  // Ahora la línea es suya.
  await page.getByRole('button', { name: /Practicar/ }).click()
  await expect(page.getByTestId('opening-line')).toContainText('Repasar tu línea')
  errors.check()
})

test('sin material: se juega desde donde acaba la teoría, con su color', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/?v=review&partida=lichess:grob')
  await page.getByRole('button', { name: /Practicar/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Jugarla' }).click()
  await expect(page.getByRole('heading', { name: 'Apertura Grob' })).toBeVisible()
  expect(new URL(page.url()).searchParams.get('color')).toBe('white')
  await expect(page.getByTestId('opening-line')).toHaveCount(0)
  errors.check()
})

test('una partida que no empieza en la posición inicial no enseña apertura', async ({ page }) => {
  await page.goto('/?v=review&partida=chesscom:otra')
  await expect(page.getByText('Esta partida aún no está analizada.')).toBeVisible()
  await expect(page.getByTestId('game-opening')).toHaveCount(0)
})
