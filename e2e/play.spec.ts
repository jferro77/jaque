import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { Chess } from 'chess.js'
import { settled, skipOnboarding, typeMove, watchErrors } from './helpers.ts'

test.beforeEach(({ page }) => skipOnboarding(page))

// Puzzle real de Lichess (CC0), mate en 2: el rival juega Txf2 y las blancas, Td8+ … Txf8#.
const PUZZLE = ['IYy7j', '7k/6pp/8/3R4/8/P5qP/1P3QP1/5rRK b - - 0 29', 'f1f2 d5d8 f2f8 d8f8', 399, 'backRankMate endgame mate mateIn2']

/** Sirve solo ese puzzle, para saber la solución. */
async function onePuzzle(page: Page) {
  await page.route('**/data/puzzles/index.json', (r) =>
    r.fulfill({ json: { bands: [{ min: 0, max: 4000, file: 'e2e.json', count: 1 }], themes: { mateIn2: 1 } } }),
  )
  await page.route('**/data/puzzles/e2e.json', (r) => r.fulfill({ json: [PUZZLE] }))
}

test('un puzzle se resuelve solo con el teclado', async ({ page }) => {
  const errors = watchErrors(page)
  await onePuzzle(page)
  await page.goto('/?v=puzzles')
  await expect(page.getByText('Juegan las blancas')).toBeVisible()
  const board = page.getByRole('img', { name: /^Tablero\./ })
  await expect(board).toHaveAttribute('aria-label', /Juegan las blancas/)
  // Con Tab se llega al campo (sin ratón).
  const input = page.getByLabel('Escribe tu jugada')
  for (let i = 0; i < 40 && !(await input.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab')
  await expect(input).toBeFocused()
  // Una jugada imposible da un error en línea y no cuenta como fallo.
  await page.keyboard.type('Cf3')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('alert')).toContainText('no es una jugada legal')
  await input.fill('')
  await page.keyboard.type('Td8')
  await page.keyboard.press('Enter')
  // La región viva anuncia la respuesta del rival.
  await expect(page.locator('p.sr-only[aria-live="polite"]')).toContainText('Negras: torre a f8')
  await expect(input).toBeFocused()
  await page.keyboard.type('txf8')
  await page.keyboard.press('Enter')
  // MEJ-011: el acierto se dice con frases variadas.
  await expect(page.getByRole('status').getByText(/^¡(Correcto|Eso es|Muy bien visto|Exacto|Clavado|Perfecto)!$/)).toBeVisible()
  await expect(board).toHaveAttribute('aria-label', /Jaque mate: ganan las blancas/)
  errors.check()
})

/** Primera lección del nivel 1, leída del mismo JSON que usa la app. */
const LESSON = JSON.parse(readFileSync(join(import.meta.dirname, '../src/content/lessons/N1-ANA-01.json'), 'utf8'))

test('una lección del nivel 1 se completa entera', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await page.goto(`/?v=lessons&id=${LESSON.id}`)
  await settled(page)
  await page.getByRole('button', { name: 'Empezar' }).click()
  const sigue = page.getByRole('button', { name: /^Sigue/ })
  const firstQuiz = (LESSON.steps as { type: string }[]).findIndex((s) => s.type === 'quiz')
  for (const [k, step] of (LESSON.steps as { type: string; [k: string]: unknown }[]).entries()) {
    // El texto del entrenador sale a bocadillos.
    while (await sigue.isVisible()) await sigue.click()
    if (step.type === 'quiz') {
      const options = step.options as string[]
      // M-04: el primer quiz se falla una vez a propósito.
      if (k === firstQuiz) await page.getByRole('button', { name: options[(step.answer as number) === 0 ? 1 : 0] }).click()
      await page.getByRole('button', { name: options[step.answer as number] }).click()
    } else if (step.type === 'demo') {
      for (let n = 0; n < (step.moves as string[]).length; n++)
        await page.getByRole('button', { name: /Ver la primera jugada|Siguiente jugada/ }).click()
    } else if (step.type === 'guess') {
      // El alumno hace las jugadas pares; las impares las responde la app.
      const solution = step.solution as string[]
      const chess = new Chess(step.fen as string)
      for (let i = 0; i < solution.length; i += 2) {
        await typeMove(page, chess.move(solution[i]).san)
        if (solution[i + 1]) chess.move(solution[i + 1])
      }
    }
    const next = page.getByRole('button', { name: k === LESSON.steps.length - 1 ? 'Terminar' : 'Continuar' })
    await expect(next).toBeEnabled()
    await next.click()
  }
  await expect(page.getByText('¡Lección completada!')).toBeVisible()
  // M-04: con un fallo, ningún objetivo sale como logrado y se propone repasar lo fallado.
  const objectives = page.locator('li[data-state]')
  await expect(objectives.first()).not.toHaveAttribute('data-state', 'ok')
  await page.getByRole('button', { name: 'Repasar lo fallado (1)' }).click()
  while (await sigue.isVisible()) await sigue.click()
  const quiz = LESSON.steps[firstQuiz] as { options: string[]; answer: number }
  await page.getByRole('button', { name: quiz.options[quiz.answer] }).click()
  await page.getByRole('button', { name: 'Terminar' }).click()
  await expect(page.getByText('¡Lección completada!')).toBeVisible()
  await expect(objectives).toHaveCount(LESSON.objectives.length)
  // Los objetivos con ejercicio salen logrados; uno sin ejercicio en la lección queda neutro («pending»).
  const practised = new Set((LESSON.steps as { objective?: number }[]).map((s) => s.objective).filter((o) => o !== undefined))
  for (const [k, li] of (await objectives.all()).entries())
    await expect(li).toHaveAttribute('data-state', practised.has(k) ? 'ok' : 'pending')
  errors.check()
})
