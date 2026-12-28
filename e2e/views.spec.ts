import { expect, test } from '@playwright/test'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

/** Todas las vistas de src/lib/route.ts (con los parámetros que necesitan). */
const VIEWS = [
  '/',
  '/?v=puzzles',
  '/?v=puzzles&repaso=1',
  '/?v=openings',
  '/?v=openings&guia=danes',
  '/?v=openings&guia=danes&parte=l:principal',
  '/?v=openings&guia=contra-stafford',
  '/?v=openings&guia=morra&parte=j:ONtar2Jk',
  '/?v=lessons',
  '/?v=lessons&id=N1-TAC-01',
  '/?v=lessonReview',
  '/?v=analysis',
  '/?v=account',
  '/?v=review',
  '/?v=review&pestana=report',
  '/?v=review&pestana=tree',
  '/?v=review&pestana=scout',
  '/?v=mistakes',
  `/?v=play&fen=${encodeURIComponent('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1')}&color=white`,
  '/?v=placement',
  '/?v=repertoire',
  '/?v=progress',
  '/?v=achievements',
  '/?v=daily',
  '/?v=run',
  '/?v=privacy',
  // Etapa «Mejora continua» (I1–I7)
  '/?v=match',
  '/?v=lessons&pestana=practicas',
  `/?v=lessons&pestana=practicas&practica=${encodeURIComponent('lesson:N1-FIN-01#6')}`,
  '/?v=mistakes&modo=nopierde',
  '/?v=convert',
  '/?v=vision',
  '/?v=blind',
  // I10: Adivina la jugada del maestro
  '/?v=lessons&pestana=maestros',
  '/?v=lessons&pestana=maestros&maestro=morphy-opera-1858',
  // Diversión: jefe de unidad, memoria, defiende, vitrina y kit
  '/?v=lessons&jefe=1-TAC-1',
  '/?v=recall',
  '/?v=defend',
  '/?v=collection',
  '/?v=kit',
  '/?v=friends',
  '/?v=tournament',
  '/?v=guide',
]

test.describe('vistas', () => {
  test.beforeEach(({ page }) => skipOnboarding(page))

  for (const url of VIEWS) {
    test(`${url} se abre sin errores de consola`, async ({ page }) => {
      const errors = watchErrors(page)
      await page.goto(url)
      await settled(page)
      await expect(page.getByRole('navigation', { name: 'Principal' }).first()).toBeAttached()
      await expect(page.getByText('Algo ha fallado')).toHaveCount(0)
      // JQ-019: cada pantalla salvo Inicio dice en la pestaña del navegador dónde estás.
      if (url !== '/') await expect(page).toHaveTitle(/ · Jaque$/)
      errors.check()
    })
  }

  test('a 375 px ninguna vista se sale por los lados', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    const wide: string[] = []
    for (const url of VIEWS) {
      await page.goto(url)
      await settled(page)
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }))
      if (scroll > client) wide.push(`${url}: ${scroll} > ${client}`)
    }
    expect(wide, wide.join('\n')).toEqual([])
  })
})

test.describe('URLs inválidas: mensaje y forma de volver', () => {
  test.beforeEach(({ page }) => skipOnboarding(page))

  const CASES: [string, RegExp, string][] = [
    // Desde I1 (MEJ-003) «Juega esta posición» vuelve a donde se abrió: Análisis, lección o partida.
    ['/?v=play&fen=basura&color=white', /posición no es válida/i, 'Volver'],
    ['/?v=review&partida=no-existe', /ya no está en este dispositivo/i, 'Ir a Partidas'],
    ['/?v=lessons&id=N9-XXX-99', /Lección no encontrada/i, 'Volver a Lecciones'],
    ['/?v=puzzles&tema=noexiste', /No hay ningún tema/i, 'Entrenar'],
  ]
  for (const [url, message, action] of CASES) {
    test(url, async ({ page }) => {
      const errors = watchErrors(page)
      await page.goto(url)
      await expect(page.getByText(message)).toBeVisible()
      // «Entrenar» es una pestaña de Puzzles desde la 6c; el resto, botones.
      const control = page.getByRole('button', { name: action }).or(page.getByRole('tab', { name: action }))
      await expect(control.first()).toBeVisible()
      await expect(page.getByRole('navigation', { name: 'Principal' }).first()).toBeAttached()
      errors.check()
    })
  }
})

test('atrás en la introducción vuelve al paso anterior', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar' }).click()
  await expect(page.getByRole('button', { name: 'Empezar' })).toHaveCount(0)
  await page.goBack()
  await expect(page.getByRole('button', { name: 'Empezar' })).toBeVisible()
  await expect(page).toHaveURL(/localhost/)
  await page.goForward()
  await expect(page.getByRole('button', { name: 'Empezar' })).toHaveCount(0)
})
