import { expect, test, type Page } from '@playwright/test'
import { FRIENDS_PORT } from '../playwright.config.ts'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

/** Amigos con un Supabase simulado: consentimiento, tablón, perfil y aviso de un brillante nuevo. */
const URL = `http://localhost:${FRIENDS_PORT}`
const ME = '11111111-0000-4000-8000-000000000000'
const ANA = '22222222-0000-4000-8000-000000000000'
const FEN = '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'
type Row = Record<string, unknown>

async function fakeServer(page: Page) {
  const base = { week: '2026-01-05', xp: 0, days: 0, lessons: 0, puzzles: 0, frame: 'none', updated_at: '' }
  const now = Date.now()
  const brilliant = (user_id: string, key: string, minsAgo: number): Row => ({ user_id, key: key.repeat(32), fen: FEN, uci: 'a1a8', played_at: new Date(now - minsAgo * 60_000).toISOString(), created_at: new Date(now - minsAgo * 60_000).toISOString() })
  const s = {
    cards: [
      { ...base, user_id: ME, code: 'AAAAAA', name: 'Yo', level: 3, share_games: false, elo: null, brilliants: 0 },
      { ...base, user_id: ANA, code: 'BBBBBB', name: 'Ana', level: 7, share_games: true, elo: 1240, brilliants: 1 },
    ] as Row[],
    brilliants: [brilliant(ANA, 'a', 90)],
    posted: [] as Row[],
    brilliant,
  }
  const user = { id: ME, aud: 'authenticated', role: 'authenticated', email: 'yo@example.test', app_metadata: {}, user_metadata: { lang: 'es' }, created_at: '2026-01-01T00:00:00Z' }
  const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const exp = Math.floor(now / 1000) + 86_400
  const session = { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: ME, exp })}.x`, refresh_token: 'x', token_type: 'bearer', expires_in: 86_400, expires_at: exp, user }
  await page.addInitScript((v) => localStorage.setItem('sb-127-auth-token', v), JSON.stringify(session))
  await page.route('http://127.0.0.1:54999/**', async (route) => {
    const req = route.request()
    const url = new globalThis.URL(req.url())
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }
    const json = (body: unknown, status = 200) => route.fulfill({ status, headers, json: body })
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (url.pathname.endsWith('/auth/v1/user')) return json(user)
    if (url.pathname.endsWith('/rpc/share_games')) {
      s.cards[0].share_games = req.postDataJSON().p_on
      return json(null)
    }
    if (url.pathname.endsWith('/friend_cards')) {
      if (req.method() === 'PATCH') Object.assign(s.cards[0], req.postDataJSON())
      return json(s.cards)
    }
    if (url.pathname.endsWith('/friend_brilliants')) {
      if (req.method() === 'POST') {
        s.posted.push(...(req.postDataJSON() as Row[]))
        // Como la clave primaria del servidor: las repetidas se descartan.
        const fresh = (req.postDataJSON() as Row[]).filter((r) => !s.brilliants.some((b) => b.key === r.key && b.user_id === r.user_id))
        s.cards[0].brilliants = Number(s.cards[0].brilliants) + fresh.length
        s.brilliants.push(...fresh.map((r) => ({ ...r, created_at: new Date().toISOString() })))
        return json(null, 201)
      }
      const is = (k: string, op: string) => url.searchParams.get(k)?.startsWith(`${op}.`) && url.searchParams.get(k)!.slice(op.length + 1)
      const only = is('user_id', 'eq')
      const not = is('user_id', 'neq')
      const since = is('created_at', 'gt')
      const by = url.searchParams.get('order')!.split('.')[0]
      return json(s.brilliants.filter((r) => (!only || r.user_id === only) && (!not || r.user_id !== not) && (!since || r.created_at! > since)).sort((a, b) => String(b[by]).localeCompare(String(a[by]))))
    }
    return json([])
  })
  return s
}

for (const [name, size] of [
  ['móvil', { width: 375, height: 740 }],
  ['escritorio', { width: 1280, height: 800 }],
] as const)
  test(`amigos: Elo, tablón, perfil y aviso de un brillante (${name})`, async ({ page }, info) => {
    const errors = watchErrors(page)
    await page.setViewportSize(size)
    await skipOnboarding(page)
    const server = await fakeServer(page)
    await page.goto(`${URL}/`)
    await settled(page)
    // Dos partidas mías con un brillante: la de práctica (con ayudas) no se publica.
    await page.evaluate(async (at) => {
      const load = (p: string) => import(/* @vite-ignore */ p)
      const [{ db }, { buildReview }] = await Promise.all([load('/src/lib/db.ts'), load('/src/lib/review.ts')])
      const moves = ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#']
      const ev = { depth: 12, lines: [{ cp: 0, pv: ['e2e4'] }] }
      for (const [id, practice] of [['lichess:x', false], ['jaque:y', true]] as const) {
        const review = buildReview({ gameId: id, moves, evals: [...moves.map(() => ev), { lines: [], depth: 0 }], bookPlies: 0, result: '1-0' })
        review.moves.forEach((m: { cls: string }, i: number) => (m.cls = i === 6 ? 'brilliant' : 'good'))
        await db.games.put({ id, source: 'lichess', playedAt: at, speed: 'blitz', white: 'yo', black: 'RivalSecreto', userColor: 'white', result: '1-0', moves, ...(practice && { practice: true }) })
        await db.reviews.put(review)
      }
    }, Date.now() - 3_600_000)

    await page.goto(`${URL}/?v=progress`)
    const card = page.getByTestId('friends-card')
    await expect(card.getByTestId('friends-feed').getByText('Ana ha hecho un brillante')).toBeVisible()
    await expect(card.getByText('Elo 1240')).toBeVisible()
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
    expect(await fits()).toBe(true)
    // Sin mi permiso no sube nada mío.
    expect(server.posted).toEqual([])
    await card.scrollIntoViewIfNeeded()
    await page.screenshot({ path: info.outputPath('antes.png') })
    await card.getByRole('button', { name: 'Compartirlos' }).click()
    await expect(card.getByText('Has hecho un brillante')).toBeVisible()
    await expect(card.getByTestId('share-games')).toHaveCount(0)
    expect(new Set(server.posted.map((r) => r.key)).size).toBe(1)
    expect(Object.keys(server.posted[0]).sort()).toEqual(['fen', 'key', 'played_at', 'uci', 'user_id'])
    expect(JSON.stringify(server.posted)).not.toMatch(/RivalSecreto|lichess/)
    expect(server.cards[0].elo).toBeGreaterThan(0)
    await card.screenshot({ path: info.outputPath('tarjeta.png') })

    // Ana hace otro: sale el aviso al mirar las novedades.
    await expect.poll(() => page.evaluate((id) => localStorage.getItem(`jaque:friendsSeen:${id}`), ME)).not.toBeNull()
    await expect(page.getByTestId('friend-toast')).toHaveCount(0)
    server.brilliants.push(server.brilliant(ANA, 'b', 0))
    await expect(async () => {
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
      await expect(page.getByTestId('friend-toast')).toBeVisible({ timeout: 800 })
    }).toPass()
    await expect(page.getByTestId('friend-toast')).toContainText('¡Ana ha hecho un brillante!')
    await page.waitForTimeout(500)
    await page.screenshot({ path: info.outputPath('aviso.png') })
    await page.getByTestId('friend-toast').getByRole('button', { name: 'Ver', exact: true }).click()

    const profile = page.getByTestId('friend-page')
    await expect(profile.getByRole('heading', { name: 'Ana', level: 1 })).toBeVisible()
    await expect(profile.getByTestId('friend-brilliants').getByRole('listitem')).toHaveCount(2)
    await expect(profile.getByText('1240')).toBeVisible()
    await page.waitForTimeout(500)
    await page.screenshot({ path: info.outputPath('perfil.png'), fullPage: true })
    expect(await fits()).toBe(true)
    await profile.getByRole('button', { name: 'Volver' }).click()

    page.on('dialog', (d) => void d.accept())
    await card.getByRole('button', { name: 'Ocultar mi Elo y mis brillantes' }).click()
    await expect(card.getByTestId('share-games')).toBeVisible()
    errors.check()
  })
