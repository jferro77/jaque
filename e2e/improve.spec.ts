import { expect, test, type Page } from '@playwright/test'
import { settled, skipOnboarding, typeMove, watchErrors } from './helpers.ts'

/** Etapa «Mejora continua» I8–I13 (auditoría A2): huecos del repertorio, glosario y rival humano. */
test.beforeEach(({ page }) => skipOnboarding(page))

/** Escribe filas en IndexedDB (la base `jaque` ya creada por la app). */
async function seed(page: Page, rows: Record<string, unknown[]>) {
  await page.evaluate(async (rows) => {
    const db = await new Promise<IDBDatabase>((res, rej) => {
      const r = indexedDB.open('jaque')
      r.onsuccess = () => res(r.result)
      r.onerror = () => rej(r.error)
    })
    for (const [store, list] of Object.entries(rows))
      await new Promise((res, rej) => {
        const tx = db.transaction(store, 'readwrite')
        for (const x of list) tx.objectStore(store).put(x)
        tx.oncomplete = res
        tx.onerror = () => rej(tx.error)
      })
    db.close()
  }, rows)
}

test('NEW-009/015: un hueco del repertorio se cubre con una respuesta humana', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await settled(page)
  const uci = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4']
  await seed(page, {
    repertoire: [{ id: `w:${uci.join(' ')}`, name: 'Italiana', eco: 'C50', color: 'white', uci, addedAt: Date.now() }],
    repReplies: [{ id: 'w:e2e4 c7c6', color: 'white', uci: ['e2e4', 'c7c6'], games: ['a', 'b', 'c'], lastAt: Date.now() }],
  })
  await page.evaluate(() => localStorage.setItem('jaque:rep-replies-v1', '1'))
  await page.goto('/?v=openings')
  await settled(page)
  await expect(page.getByText('Te juegan y no lo tienes')).toBeVisible()
  await page.getByRole('button', { name: /Añadir respuesta/ }).first().click()
  // Estadísticas humanas precalculadas (NEW-015): 1.e4 c6 está en los datos de todos los niveles.
  const human = page.getByRole('button', { name: /2\.d4/ }).first()
  await expect(human).toBeVisible()
  await human.click()
  await page.getByRole('button', { name: /Añadir a mi repertorio/ }).click()
  await expect(page.getByText('¡Hueco cubierto!')).toBeVisible()
  await expect(page.getByText('Te juegan y no lo tienes')).toHaveCount(0)
  errors.check()
})

test('NEW-011: el glosario de Lecciones abre la hoja de un término', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/?v=lessons')
  await settled(page)
  await page.getByRole('button', { name: 'Glosario' }).click()
  await page.getByRole('button', { name: /^Clavada/ }).first().click()
  const sheet = page.getByRole('dialog', { name: /Clavada/ })
  await expect(sheet).toBeVisible()
  await expect(sheet.getByText(/Lo aprendes en|Estás en esta lección/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(sheet).toHaveCount(0)
  errors.check()
})

async function startHuman(page: Page) {
  await page.goto('/?v=match')
  await settled(page)
  await page.getByRole('radio', { name: /^Blancas/ }).click()
  await page.getByRole('radio', { name: /Humano/ }).click()
  await page.getByRole('button', { name: /A jugar/ }).click()
  await expect(page.getByLabel('Escribe tu jugada')).toBeVisible({ timeout: 30_000 })
}

test('NEW-014: el rival humano (Maia) contesta con la red descargada', async ({ page }) => {
  const errors = watchErrors(page)
  const maia: string[] = []
  page.on('response', (r) => r.url().includes('/maia/') && maia.push(`${r.status()}`))
  await startHuman(page)
  expect(maia).toEqual(['200'])
  await expect(page.getByText(/Humano · \d{4}/).first()).toBeVisible()
  await expect(page.getByText('No se pudo descargar el rival humano')).toHaveCount(0)
  await typeMove(page, 'e4')
  await expect(page.locator('p.sr-only[aria-live="polite"]')).toContainText('Negras:', { timeout: 30_000 })
  errors.check()
})

test('NEW-014: sin la red, aviso y rival entrenador', async ({ page }) => {
  await page.route('**/maia/**', (r) => r.fulfill({ status: 404, body: '' }))
  await startHuman(page)
  await expect(page.getByText('No se pudo descargar el rival humano')).toBeVisible()
  await typeMove(page, 'e4')
  await expect(page.locator('p.sr-only[aria-live="polite"]')).toContainText('Negras:', { timeout: 30_000 })
})
