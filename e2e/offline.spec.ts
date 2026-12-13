import { expect, test } from '@playwright/test'
import { settled, skipOnboarding } from './helpers.ts'

// Aquí sí hace falta el service worker (en los demás tests va bloqueado).
test.use({ serviceWorkers: 'allow' })

test('sin conexión se abre una lección ya vista y el análisis tras usarlo una vez', async ({ page, context }) => {
  test.setTimeout(120_000)
  await skipOnboarding(page)
  await page.goto('/')
  // Primera visita: se instala el service worker y pasa a controlar la página.
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)

  // Con conexión: se ve una lección y se usa el análisis (lección y motor quedan en caché).
  await page.goto('/?v=lessons&id=N1-TAC-01')
  await expect(page.getByRole('button', { name: 'Empezar' })).toBeVisible()
  await page.goto('/?v=analysis')
  await expect(page.getByText(/prof\. \d+/)).toBeVisible({ timeout: 30_000 })
  await page.waitForTimeout(1000)

  await context.setOffline(true)
  await page.goto('/?v=lessons&id=N1-TAC-01')
  await settled(page)
  await expect(page.getByRole('button', { name: 'Empezar' })).toBeVisible()
  await page.goto('/?v=analysis')
  await expect(page.getByText(/prof\. \d+/)).toBeVisible({ timeout: 30_000 })
  // Una lección que no se ha visto avisa de que no se pudo cargar (no se queda en blanco).
  await page.goto('/?v=lessons&id=N1-TAC-02')
  await expect(page.getByText('No se pudo cargar la lección')).toBeVisible()
})

test('«Descargar todo» deja todas las lecciones y el motor para usar sin conexión', async ({ page, context }) => {
  test.setTimeout(180_000)
  await skipOnboarding(page)
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)

  await page.goto('/?v=account')
  await page.getByRole('button', { name: 'Descargar todo para usar sin conexión' }).click()
  await expect(page.getByRole('progressbar', { name: 'Descarga para usar sin conexión' })).toBeVisible()
  await expect(page.getByText('Listo: las lecciones y el motor ya funcionan sin conexión.')).toBeVisible({ timeout: 120_000 })

  await context.setOffline(true)
  // Una lección que no se había abierto nunca.
  await page.goto('/?v=lessons&id=N5-TAC-01')
  await expect(page.getByRole('button', { name: 'Empezar' })).toBeVisible()
  await page.goto('/?v=analysis')
  await expect(page.getByText(/prof\. \d+/)).toBeVisible({ timeout: 30_000 })
})
