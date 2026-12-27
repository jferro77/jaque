import { expect, test } from '@playwright/test'
import { settled, skipOnboarding, typeMove, watchErrors } from './helpers.ts'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

test.beforeEach(async ({ page }) => {
  await skipOnboarding(page)
  await page.addInitScript(() => sessionStorage.setItem('jaque:move-input', '1'))
  await page.setViewportSize({ width: 375, height: 812 })
})

const fits = (page: import('@playwright/test').Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)

for (const [theme, mode] of [['arcade', 'dark'], ['arcade', 'light'], ['cuaderno', 'light'], ['cuaderno', 'dark']] as const)
  test(`una partida de torneo se apunta, se guarda, se analiza y se corrige (${theme} ${mode})`, async ({ page }, info) => {
    const errors = watchErrors(page)
    await page.addInitScript(([t, m]) => {
      localStorage.setItem('jaque:theme', t)
      localStorage.setItem('jaque:mode', m)
    }, [theme, mode])
    await page.goto('/?v=tournament')
    await settled(page)
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    await expect(page.locator('html')).toHaveAttribute('data-mode', mode)
    // Un torneo que se juega hoy ofrece apuntar sus partidas.
    await page.getByLabel('¿Qué torneo es?').fill('Open de Navidad')
    await page.getByLabel('¿Qué día empieza?').fill(today())
    await page.getByRole('radio', { name: '1 hora' }).click()
    await page.getByRole('button', { name: 'Crear mi plan' }).click()
    await page.getByRole('button', { name: 'Apuntar una partida' }).click()

    const rec = page.getByTestId('record-page')
    await page.screenshot({ path: info.outputPath('vacia.png'), fullPage: true })
    for (const m of ['e4', 'e5', 'Dh5', 'Cc6', 'Ac4', 'd6']) await typeMove(page, m)
    // Un error al apuntar: se vuelve atrás y se cambia sin perder lo demás.
    await rec.getByRole('button', { name: 'Cc6' }).click()
    await rec.getByRole('button', { name: 'Jugada anterior' }).click()
    await typeMove(page, 'Cf6')
    await expect(rec.getByRole('list', { name: 'Jugadas' })).toContainText('Ac4')
    await rec.getByRole('button', { name: 'Deshacer' }).click()
    await expect(rec.getByRole('button', { name: 'Cc6' })).toBeVisible()
    // Cerrar la app no la pierde.
    await page.reload()
    await expect(rec.getByRole('button', { name: 'd6' })).toBeVisible()
    await rec.getByRole('button', { name: 'Deshacer' }).click()
    await typeMove(page, 'Cf6')
    await typeMove(page, 'Dxf7')
    await page.screenshot({ path: info.outputPath('apuntada.png'), fullPage: true })
    expect(await fits(page)).toBe(true)

    await rec.getByRole('button', { name: 'Guardar la partida' }).click()
    const box = page.getByRole('dialog', { name: 'Guardar la partida' })
    await expect(box.getByRole('button', { name: 'Open de Navidad' })).toHaveAttribute('aria-pressed', 'true')
    await expect(box.getByRole('radio', { name: '1 hora' })).toBeChecked()
    await expect(box.getByRole('button', { name: 'Guardar y analizar' })).toBeDisabled()
    await box.getByRole('radio', { name: 'Blancas' }).click()
    // Es mate: el resultado sale solo.
    await expect(box.getByRole('radio', { name: 'Victoria' })).toBeChecked()
    await box.getByLabel('Rival').fill('Ana')
    await page.waitForTimeout(300)
    await page.screenshot({ path: info.outputPath('guardar.png') })
    await box.getByRole('button', { name: 'Guardar y analizar' }).click()
    await expect(page.getByRole('button', { name: 'Reproducir la partida' })).toBeVisible({ timeout: 45_000 })

    await page.getByRole('button', { name: 'Corregir los datos' }).click()
    const edit = page.getByRole('dialog', { name: 'Datos de la partida' })
    await expect(edit.getByLabel('Rival')).toHaveValue('Ana')
    await edit.getByLabel('Rival').fill('Luis')
    await edit.getByRole('button', { name: 'Guardar', exact: true }).click()
    await expect(page.getByText('Luis').first()).toBeVisible()

    // Está en «Tus partidas» y sigue ahí al volver a abrir.
    await page.goto('/?v=review')
    await settled(page)
    await expect(page.getByRole('button', { name: /Luis.*Open de Navidad/ }).first()).toBeVisible()
    await page.screenshot({ path: info.outputPath('lista.png') })
    expect(await fits(page)).toBe(true)
    // Lo apuntado ya no está a medias.
    await page.goto('/?v=record')
    await settled(page)
    await expect(rec.getByRole('button', { name: 'Guardar la partida' })).toBeDisabled()
    errors.check()
  })

test('una de 960 se apunta desde su posición', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('/?v=record&960=1')
  await settled(page)
  const row = page.getByRole('group', { name: 'Primera fila' })
  await row.getByRole('button', { name: /^a1/ }).click()
  await row.getByRole('button', { name: /^e1/ }).click()
  await expect(page.getByText('Los alfiles van en colores distintos')).toBeVisible()
  await row.getByRole('button', { name: /^a1/ }).click()
  await row.getByRole('button', { name: /^e1/ }).click()
  await row.getByRole('button', { name: /^b1/ }).click()
  await row.getByRole('button', { name: /^a1/ }).click()
  await page.screenshot({ path: info.outputPath('960.png'), fullPage: true })
  for (const m of ['Cb3', 'e5']) await typeMove(page, m)
  await page.getByRole('button', { name: 'Guardar la partida' }).click()
  const box = page.getByRole('dialog', { name: 'Guardar la partida' })
  await box.getByRole('radio', { name: 'Negras' }).click()
  await box.getByRole('radio', { name: 'Tablas' }).click()
  await box.getByRole('button', { name: 'Guardar y analizar' }).click()
  await expect(page.getByTestId('kind-chess960')).toBeVisible()
  errors.check()
})

test('lo que se mete en Análisis también se guarda', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/?v=analysis')
  await settled(page)
  await expect(page.getByRole('button', { name: 'Guardar en mis partidas' })).toHaveCount(0)
  await page.getByLabel('Pegar PGN o FEN').fill('1. e4 c5 2. Nf3 d6')
  await page.getByRole('button', { name: 'Cargar' }).click()
  await page.getByRole('button', { name: 'Guardar en mis partidas' }).click()
  const box = page.getByRole('dialog', { name: 'Guardar la partida' })
  await box.getByRole('radio', { name: 'Negras' }).click()
  await box.getByRole('radio', { name: 'Derrota' }).click()
  await box.getByRole('button', { name: 'Guardar y analizar' }).click()
  await expect(page.getByRole('button', { name: 'Corregir los datos' })).toBeVisible()
  errors.check()
})
