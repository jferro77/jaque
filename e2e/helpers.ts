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
