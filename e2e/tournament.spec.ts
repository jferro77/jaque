import { expect, test } from '@playwright/test'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

const day = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

for (const [name, size] of [
  ['móvil', { width: 375, height: 740 }],
  ['escritorio', { width: 1280, height: 800 }],
] as const)
  test(`torneo: se crean dos, mandan en el plan de hoy, se cambian y se quitan (${name})`, async ({ page }, info) => {
    const errors = watchErrors(page)
    await skipOnboarding(page)
    await page.setViewportSize(size)
    await page.goto('/?v=tournament')
    await settled(page)
    const cup = page.getByTestId('tournament-page')
    await page.screenshot({ path: info.outputPath('nuevo.png') })
    const create = cup.getByRole('button', { name: 'Crear mi plan' })
    await cup.getByLabel('¿Qué torneo es?').fill('Open de Navidad')
    await cup.getByLabel('¿Qué día empieza?').fill(day(-1))
    await expect(create).toBeDisabled()
    // A 4 días toca partida.
    await cup.getByLabel('¿Qué día empieza?').fill(day(4))
    await expect(cup.getByRole('radio', { name: 'En serio' })).toBeChecked()
    await cup.getByRole('radio', { name: 'Sin agobios' }).click()
    await page.screenshot({ path: info.outputPath('formulario.png'), fullPage: true })
    await create.click()
    await expect(cup.getByTestId('tournament-left')).toHaveText('Faltan 4 días')
    await expect(cup.getByTestId('tournament-days').getByRole('listitem')).toHaveCount(5)
    await expect(cup.getByTestId('tournament-days').locator('[aria-current]')).toContainText('Partida seria')
    await expect(cup.getByRole('button', { name: 'Juega una partida seria' })).toBeVisible()
    await page.waitForTimeout(600)
    await page.screenshot({ path: info.outputPath('plan.png'), fullPage: true })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)

    // Otro a la vez, a tope: los dos a la vista, un solo camino y el ritmo del más serio.
    await cup.getByRole('button', { name: 'Añadir otro torneo' }).click()
    await cup.getByLabel('¿Qué torneo es?').fill('Provincial')
    await cup.getByLabel('¿Qué día empieza?').fill(day(7))
    await cup.getByRole('radio', { name: 'A tope' }).click()
    await create.click()
    await expect(cup.getByTestId('tournament-left')).toHaveText(['Faltan 4 días', 'Faltan 7 días'])
    await expect(cup.getByTestId('tournament-effort')).toHaveText(['Sin agobios · 10 min al día', 'A tope · 40 min al día'])
    await expect(cup.getByTestId('tournament-days').getByRole('listitem')).toHaveCount(8)
    await expect(cup.getByTestId('tournament-days')).toContainText('Provincial')
    await page.waitForTimeout(600)
    await page.screenshot({ path: info.outputPath('dos.png'), fullPage: true })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)

    // Es el mismo plan que en Inicio.
    await page.goto('/')
    await settled(page)
    await expect(page.getByTestId('tournament-strip')).toContainText('Open de Navidad')
    await expect(page.getByTestId('tournament-strip')).toContainText('Provincial')
    await expect(page.getByRole('button', { name: 'Juega una partida seria' })).toBeVisible()
    await page.getByTestId('tournament-strip').click()

    // Quitar uno deja el otro.
    await cup.getByRole('button', { name: 'Quitar el torneo: Provincial' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Quitar', exact: true }).click()
    await expect(cup.getByTestId('tournament-left')).toHaveCount(1)
    await expect(cup.getByTestId('tournament-left')).toHaveText('Faltan 4 días')

    // Mañana: día suave.
    await cup.getByRole('button', { name: 'Cambiar el torneo' }).click()
    await cup.getByLabel('¿Qué día empieza?').fill(day(1))
    await cup.getByRole('button', { name: 'Guardar' }).click()
    await expect(cup.getByTestId('tournament-left')).toHaveText('Es mañana')
    await expect(cup.getByRole('button', { name: '5 puzzles para mantener el ojo' })).toBeVisible()

    await cup.getByRole('button', { name: 'Quitar el torneo' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Quitar', exact: true }).click()
    await expect(create).toBeVisible()
    await page.goto('/')
    await settled(page)
    await expect(page.getByTestId('tournament-strip')).toHaveCount(0)
    await expect(page.getByText('5 puzzles para mantener el ojo')).toHaveCount(0)
    errors.check()
  })
