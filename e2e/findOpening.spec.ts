import { expect, test } from '@playwright/test'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

test.use({ viewport: { width: 375, height: 812 } })
test.beforeEach(async ({ page }) => skipOnboarding(page))

test('las preguntas acaban en una apertura para cada caso, se recuerdan y se empieza a aprender', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings')
  await settled(page)
  await page.getByTestId('find-quiz').click()
  await expect(page).toHaveURL(/buscar=preguntas/)
  await page.getByRole('button', { name: 'Poner trampas' }).click()
  // Se puede volver a la anterior.
  await page.getByRole('button', { name: 'Pregunta anterior' }).click()
  await page.getByRole('button', { name: 'Poner trampas' }).click()
  await page.getByRole('button', { name: 'Sí, me la juego' }).click()
  await page.getByRole('button', { name: 'Abierto' }).click()
  await page.getByRole('button', { name: 'Lo normal' }).click()

  const white = page.getByTestId('pick-white')
  await expect(white).toHaveAttribute('data-opening', 'viena')
  await expect(white.getByTestId('pick-why')).toHaveText(/En \d+ de cada 100 partidas el rival es el primero en fallar\./)
  // Con negras, quien quiere trampas tiene el Stafford.
  await expect(page.getByTestId('pick-vsE4')).toHaveAttribute('data-opening', 'stafford')
  await expect(page.getByTestId('pick-vsD4')).toBeVisible()
  await white.getByRole('button', { name: 'Otra' }).click()
  await expect(white).not.toHaveAttribute('data-opening', 'viena')

  await page.reload()
  await expect(white).toHaveAttribute('data-opening', 'viena')
  await white.getByRole('button', { name: 'Ver la guía' }).click()
  await expect(page).toHaveURL(/guia=viena/)
  await page.goBack()
  // Con 1…e5 también te pueden jugar 2.Ac4 o 2.Cc3: ahí mismo están sus guías. Con blancas, no.
  await expect(white.getByTestId('also-met')).toHaveCount(0)
  await page.getByTestId('pick-vsE4').getByRole('button', { name: 'Contra la Vienesa' }).click()
  await expect(page).toHaveURL(/guia=contra-vienesa/)
  await page.goBack()

  await page.getByTestId('pick-vsD4').getByRole('button', { name: 'Aprenderla' }).click()
  await expect(page).toHaveURL(/linea=/)
  await expect(page.getByText('Aprender: juega la flecha')).toBeVisible()
  await page.goto('/?v=openings')
  await settled(page)
  await expect(page.getByTestId('lines-to-learn')).toBeVisible()
  await page.goto('/?v=openings&buscar=preguntas')
  await expect(page.getByTestId('pick-vsD4').getByRole('button', { name: 'Practicar' })).toBeVisible()
  await page.getByRole('button', { name: 'Repetir las preguntas' }).click()
  await expect(page.getByRole('heading', { name: '¿Qué te divierte más?' })).toBeVisible()
  log.check()
})

test('buscar por lo que quieres: desde los botones y escribiéndolo', async ({ page }) => {
  const log = watchErrors(page)
  await page.goto('/?v=openings')
  await settled(page)
  await page.getByLabel('Buscar apertura').fill('trampas')
  await expect(page.getByText(/No hay ninguna apertura/)).toHaveCount(0)
  await page.getByTestId('goal-result-trampas').click()
  await expect(page).toHaveURL(/buscar=trampas/)
  await page.getByTestId('opening-danes').click()
  await page.getByRole('button', { name: 'Ver la guía' }).click()
  await expect(page.getByRole('heading', { name: 'Gambito danés' })).toBeVisible()

  await page.goto('/?v=openings')
  await page.getByTestId('goal-tranquilo').click()
  await expect(page.getByTestId('goal-list').getByRole('listitem').first()).toBeVisible()
  await expect(page.getByTestId('opening-danes')).toHaveCount(0)
  await page.getByTestId('opening-londres').click()
  await page.getByRole('button', { name: 'Aprenderla' }).click()
  await expect(page.getByText('Aprender: juega la flecha')).toBeVisible()
  log.check()
})

test('en inglés', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('jaque:lang', 'en'))
  await page.goto('/?v=openings&buscar=ataque')
  await expect(page.getByRole('heading', { name: 'Attack the king' })).toBeVisible()
  await expect(page.getByTestId('opening-danes')).toContainText('Danish Gambit')
  await page.goto('/?v=openings&buscar=preguntas')
  await expect(page.getByRole('heading', { name: 'What do you enjoy most?' })).toBeVisible()
})
