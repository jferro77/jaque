import { expect, test } from '@playwright/test'
import { fakeAttempts, fakeGames } from '../src/lib/testHistory.ts'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

/** Actualizar con historial: un solo aviso, y la pantalla de logros por dificultad y por área (375 px, claro y oscuro). */
test('logros: un aviso para los ya cumplidos, dificultad y lo que falta', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.setViewportSize({ width: 375, height: 740 })
  await skipOnboarding(page)
  await page.goto('/')
  await settled(page)
  const items = fakeGames(150, 2)
  await page.evaluate(
    async ([items, attempts]) => {
      const db = await new Promise<IDBDatabase>((ok) => {
        const r = indexedDB.open('jaque')
        r.onsuccess = () => ok(r.result)
      })
      const tx = db.transaction(['games', 'reviews', 'puzzleAttempts', 'syncMeta', 'achievements'], 'readwrite')
      for (const i of items) {
        tx.objectStore('games').put(i.game)
        tx.objectStore('reviews').put(i.review)
      }
      for (const a of attempts) tx.objectStore('puzzleAttempts').add(a)
      for (const id of ['puzzles-1', 'puzzles-2', 'games-1', 'games-2', 'games-3', 'accuracy-1', 'brilliant-1', 'brilliant-2', 'upset-1']) tx.objectStore('achievements').put({ id, at: 1_790_000_000_000 })
      // Como lo dejaba la versión anterior.
      for (const id of ['achievementSet', 'gameStatsCache2']) tx.objectStore('syncMeta').delete(id)
      await new Promise((ok) => (tx.oncomplete = ok))
      db.close()
    },
    [items, fakeAttempts(160, 2)] as const,
  )
  await page.goto('/')
  const toast = page.getByRole('button', { name: /logros nuevos/ })
  await expect(toast).toBeVisible()
  await expect(toast).not.toContainText('+')
  await page.screenshot({ path: info.outputPath('aviso.png') })
  await toast.click()
  await expect(page.getByTestId('achievements-count')).toBeVisible()
  await expect(page.getByText('Por lo que ya has jugado')).toBeHidden()

  // Lo que falta, con su cifra, y filtro por dificultad.
  const grid = page.getByTestId('achievement-grid')
  await grid.getByRole('button', { name: 'Muro de piedra' }).click()
  await expect(page.getByTestId('achievement-detail')).toContainText('/ 30')
  await expect(page.getByTestId('achievement-detail')).toContainText('Difícil')
  await page.getByRole('button', { name: /^Épica/ }).click()
  await expect(grid.getByRole('button', { name: 'Partida perfecta' })).toBeVisible()
  await expect(grid.getByRole('button', { name: 'Muro de piedra' })).toBeHidden()
  await page.getByRole('button', { name: /^Épica/ }).click()
  await page.getByRole('tab', { name: /Finales/ }).click()
  await expect(grid.getByRole('button', { name: 'Hueso duro' })).toBeVisible()
  await page.getByRole('tab', { name: /Partidas/ }).click()

  for (const [theme, mode] of [['arcade', 'dark'], ['arcade', 'light'], ['cuaderno', 'light'], ['cuaderno', 'dark']]) {
    await page.evaluate(([a, b]) => {
      localStorage.setItem('jaque:theme', a)
      localStorage.setItem('jaque:mode', b)
    }, [theme, mode])
    await page.goto('/?v=achievements')
    await expect(page.getByTestId('achievements-count')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-mode', mode)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    await page.screenshot({ path: info.outputPath(`logros-${theme}-${mode}.png`), fullPage: true })
  }
  errors.check()
})
