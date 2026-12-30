import { expect, test } from '@playwright/test'
import { settled, skipOnboarding } from './helpers.ts'

/*
 * App abierta mientras se publica una versión nueva: el trozo que falta por cargar ya no está en el servidor (404).
 * Se pone al día sola una vez; si sigue sin estar, enseña el aviso y no entra en bucle.
 */
test.beforeEach(async ({ page }) => skipOnboarding(page))

test('Aperturas: si falta un trozo, la app se pone al día y abre la pantalla', async ({ page }) => {
  let gone = 0
  await page.route(/assets\/repertoireData-.*\.js/, (r) => (gone++ ? r.continue() : r.fulfill({ status: 404, contentType: 'text/html', body: 'no' })))
  await page.goto('/?v=openings')
  await expect(page.getByTestId('guide-italiana').first()).toBeVisible()
  expect(gone).toBeGreaterThan(1)
  await expect(page.getByText('Algo ha fallado en esta pantalla')).toHaveCount(0)
})

test('una guía que falta también se recupera', async ({ page }) => {
  let gone = 0
  await page.route(/assets\/guia-morra-.*\.js/, (r) => (gone++ ? r.continue() : r.fulfill({ status: 404, contentType: 'text/html', body: 'no' })))
  await page.goto('/?v=openings&guia=morra')
  await expect(page.getByRole('heading', { name: 'Gambito Smith-Morra' })).toBeVisible()
})

test('si el trozo sigue sin estar, avisa y no recarga en bucle', async ({ page }) => {
  let loads = 0
  page.on('load', () => loads++)
  await page.route(/assets\/repertoireData-.*\.js/, (r) => r.fulfill({ status: 404, contentType: 'text/html', body: 'no' }))
  await page.goto('/?v=openings')
  await expect(page.getByText('Algo ha fallado en esta pantalla')).toBeVisible()
  await page.waitForTimeout(1500)
  expect(loads).toBe(2)
  // El resto de la app sigue funcionando.
  await page.goto('/?v=home')
  await settled(page)
  await expect(page.getByText('Algo ha fallado en esta pantalla')).toHaveCount(0)
})
