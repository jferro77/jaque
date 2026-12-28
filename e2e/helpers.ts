import { expect, type Page } from '@playwright/test'

/** Marca la introducción como hecha antes de cargar la app. */
export async function skipOnboarding(page: Page) {
  await page.addInitScript(() => localStorage.setItem('jaque:onboarding', 'done'))
}

/** Recoge los errores de consola y de página; `check()` falla si hubo alguno. */
export function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  return {
    errors,
    check: () => expect(errors, errors.join('\n')).toEqual([]),
  }
}

/** Espera a que la vista haya cargado (sin el «Cargando…» del Suspense). */
export async function settled(page: Page) {
  await expect(page.locator('main')).toBeVisible()
  await expect(page.locator('main').getByText('Cargando…', { exact: true })).toHaveCount(0)
  await page.waitForTimeout(400)
}

/** Escribe una jugada en el campo «Escribe tu jugada» del tablero. */
export async function typeMove(page: Page, move: string) {
  const input = page.getByLabel('Escribe tu jugada')
  await expect(input).toBeVisible()
  await input.fill(move)
  await input.press('Enter')
}

export type Seed = { id: string; moves: string; userColor?: 'white' | 'black'; source?: string; opening?: string }

/** Mete partidas sin analizar en la base de datos de la app (ya abierta). */
export async function seedGames(page: Page, games: Seed[]) {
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
