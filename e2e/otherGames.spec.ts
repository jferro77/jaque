import { expect, test } from '@playwright/test'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

const BOT = `[Event "Vs. Computer"]
[Site "Chess.com"]
[Date "2026.12.20"]
[White "Ana"]
[Black "Prueba-BOT"]
[Result "1-0"]

1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0`

const C960 = `[Event "Live Chess"]
[Site "Chess.com"]
[White "Ana"]
[Black "Luis"]
[Result "1-0"]
[Variant "Chess960"]
[SetUp "1"]
[FEN "rkqbnrbn/pppppppp/8/8/8/8/PPPPPPPP/RKQBNRBN w FAfa - 0 1"]

1. g4 d5 2. e3 e5 3. f4 e4 4. d3 Nd6 5. f5 Re8 6. Ng3 f6 7. Nh5 Re7 8. Bf2 Qd7 9. Bg3 a5 10. Ng2 a4 11. a3 Nb5 12. Be2 Ra6 13. Qd2 Rb6 14. O-O Nd6 1-0`

test.beforeEach(async ({ page }) => {
  await skipOnboarding(page)
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/?v=review')
  await settled(page)
})

test('una partida contra un bot se pega, se analiza y se filtra', async ({ page }) => {
  const errors = watchErrors(page)
  await page.getByRole('button', { name: 'Añadir partida contra un bot' }).click()
  const box = page.getByRole('dialog', { name: 'Añadir una partida' })
  // Lo que no vale lo dice en corto.
  await box.getByLabel('PGN de la partida').fill('[Variant "Crazyhouse"]\n\n1. e4 e5')
  await expect(box.getByRole('alert')).toContainText('otras reglas')
  await box.getByLabel('PGN de la partida').fill(BOT)
  await expect(box.getByRole('radio', { name: 'Ana' })).toBeChecked()
  await expect(box.getByRole('radio', { name: 'Bot', exact: true })).toBeChecked()
  await box.getByRole('button', { name: 'Guardar y analizar' }).click()
  await expect(page.getByTestId('kind-bot')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Reproducir la partida' })).toBeVisible({ timeout: 45_000 })
  // Un bot no se puede estudiar, y la partida se puede quitar.
  await expect(page.getByRole('button', { name: /Estudiar a/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Quitar esta partida' }).click()
  await page.getByRole('button', { name: 'Quitar', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Trae tus partidas' })).toBeVisible()
  errors.check()
})

test('una de 960 se ve desde su posición, con el enroque bien puesto, y se puede seguir jugando', async ({ page }) => {
  const errors = watchErrors(page)
  await page.getByRole('button', { name: 'Añadir partida contra un bot' }).click()
  const box = page.getByRole('dialog', { name: 'Añadir una partida' })
  await box.getByLabel('PGN de la partida').fill(C960)
  await expect(box.getByRole('button', { name: 'Guardar y analizar' })).toBeDisabled()
  await box.getByRole('radio', { name: 'Ana' }).click()
  await box.getByRole('button', { name: 'Guardar y analizar' }).click()
  await expect(page.getByTestId('kind-chess960')).toBeVisible()
  await expect(page.getByTestId('game-opening')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Reproducir la partida' })).toBeVisible({ timeout: 45_000 })
  await page.getByRole('button', { name: /O-O$/ }).click()
  const board = page.getByRole('img', { name: /rey en g1/ })
  await expect(board).toBeVisible()
  await expect(board).toHaveAccessibleName(/torres en .*f1/)
  await page.getByRole('button', { name: 'Practicar desde aquí' }).click()
  await expect(page.getByLabel('Escribe tu jugada')).toBeVisible()
  errors.check()
})
