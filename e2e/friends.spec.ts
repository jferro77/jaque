import { expect, test, type Page } from '@playwright/test'
import { FRIENDS_PORT } from '../playwright.config.ts'
import { settled, skipOnboarding, watchErrors } from './helpers.ts'

/** Amigos con un Supabase simulado: consentimiento, tablón, perfil, partidas y aviso de un brillante nuevo. */
const URL = `http://localhost:${FRIENDS_PORT}`
const ME = '11111111-0000-4000-8000-000000000000'
const ANA = '22222222-0000-4000-8000-000000000000'
const FEN = '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'
type Row = Record<string, unknown>

async function fakeServer(page: Page, { joined = true, signedIn = true } = {}) {
  const base = { week: '2026-01-05', xp: 0, days: 0, lessons: 0, puzzles: 0, frame: 'none', updated_at: '' }
  const now = Date.now()
  const brilliant = (user_id: string, key: string, minsAgo: number): Row => ({ user_id, key: key.repeat(32), fen: FEN, uci: 'a1a8', game: 'e'.repeat(32), ply: 6, played_at: new Date(now - minsAgo * 60_000).toISOString(), created_at: new Date(now - minsAgo * 60_000).toISOString() })
  const feat = (user_id: string, kind: string, value: string, minsAgo: number): Row => ({ user_id, kind, value, at: new Date(now - minsAgo * 60_000).toISOString(), created_at: new Date(now - minsAgo * 60_000).toISOString() })
  const ana: Row = { ...base, user_id: ANA, code: 'BBBBBB', name: 'Ana', level: 7, share_games: true, share_feats: true, elo: 1240, brilliants: 1 }
  const s = {
    cards: (joined ? [{ ...base, user_id: ME, code: 'AAAAAA', name: 'Yo', level: 3, share_games: false, share_feats: false, elo: null, brilliants: 0 }, ana] : []) as Row[],
    added: [] as string[],
    brilliants: [brilliant(ANA, 'a', 90)],
    feats: [feat(ANA, 'elo', 'lichess:blitz:1400', 200), feat(ANA, 'achievement', 'puzzles-2', 260), feat(ANA, 'achievement', 'streak-2', 261)],
    feat,
    posted: [] as Row[],
    games: Array.from({ length: 23 }, (_, i): Row => ({
      user_id: ANA,
      key: i ? String(i).padStart(32, '0') : 'e'.repeat(32),
      source: 'lichess',
      played_at: new Date(now - (90 + i * 60) * 60_000).toISOString(),
      speed: 'blitz',
      white: 'ana_lichess',
      black: `rival${i}`,
      white_rating: 1500,
      black_rating: 1480,
      user_color: 'white',
      result: '1-0',
      opening: "Scholar's Mate",
      moves: 'e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#',
      classes: i ? null : 'ffeeela',
      white_accuracy: i ? null : 97,
      black_accuracy: i ? null : 41,
    })),
    brilliant,
  }
  const user = { id: ME, aud: 'authenticated', role: 'authenticated', email: 'yo@example.test', app_metadata: {}, user_metadata: { lang: 'es' }, created_at: '2026-01-01T00:00:00Z' }
  const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const exp = Math.floor(now / 1000) + 86_400
  const session = { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: ME, exp })}.x`, refresh_token: 'x', token_type: 'bearer', expires_in: 86_400, expires_at: exp, user }
  if (signedIn) await page.addInitScript((v) => localStorage.setItem('sb-127-auth-token', v), JSON.stringify(session))
  await page.route('http://127.0.0.1:54999/**', async (route) => {
    const req = route.request()
    const url = new globalThis.URL(req.url())
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }
    const json = (body: unknown, status = 200) => route.fulfill({ status, headers, json: body })
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (url.pathname.endsWith('/auth/v1/user')) return json(user)
    if (url.pathname.endsWith('/rpc/share_games')) {
      s.cards[0].share_games = req.postDataJSON().p_on
      s.cards[0].share_since = req.postDataJSON().p_on ? new Date().toISOString() : null
      return json(null)
    }
    if (url.pathname.endsWith('/rpc/share_feats')) {
      s.cards[0].share_feats = req.postDataJSON().p_on
      return json(null)
    }
    if (url.pathname.endsWith('/friend_feats')) {
      if (req.method() === 'POST') {
        s.feats.push(...(req.postDataJSON() as Row[]).map((r) => ({ ...r, created_at: new Date().toISOString() })))
        return json(null, 201)
      }
      const q = (k: string, op: string) => (url.searchParams.get(k)?.startsWith(`${op}.`) ? url.searchParams.get(k)!.slice(op.length + 1) : null)
      const [only, not, since] = [q('user_id', 'eq'), q('user_id', 'neq'), q('created_at', 'gt')]
      return json(s.feats.filter((r) => (!only || r.user_id === only) && (!not || r.user_id !== not) && (!since || String(r.created_at) > since)).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))))
    }
    if (url.pathname.endsWith('/rpc/add_friend')) {
      s.added.push(req.postDataJSON().p_code)
      s.cards.push(ana)
      return json(ANA)
    }
    if (url.pathname.endsWith('/friend_cards')) {
      if (req.method() === 'POST') {
        s.cards.unshift({ ...base, share_games: false, share_feats: false, elo: null, brilliants: 0, ...req.postDataJSON() })
        return json(s.cards[0], 201)
      }
      if (req.method() === 'PATCH') Object.assign(s.cards[0], req.postDataJSON())
      return json(s.cards)
    }
    if (url.pathname.endsWith('/friend_brilliants')) {
      if (req.method() === 'DELETE') {
        const keys = url.searchParams.get('key')!
        s.brilliants = s.brilliants.filter((b) => `eq.${b.user_id}` !== url.searchParams.get('user_id') || !keys.includes(String(b.key)))
        return json(null)
      }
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
    if (url.pathname.endsWith('/friend_games')) {
      if (req.method() === 'POST') {
        s.games.push(...(req.postDataJSON() as Row[]))
        return json(null, 201)
      }
      const eq = (k: string) => url.searchParams.get(k)?.replace('eq.', '')
      const keys = url.searchParams.get('key')
      if (keys?.startsWith('in.')) return json(s.games.filter((g) => keys.includes(String(g.key))))
      const from = Number(url.searchParams.get('offset') ?? 0)
      return json(s.games.filter((g) => g.user_id === eq('user_id') && (!eq('key') || g.key === eq('key'))).slice(from, from + Number(url.searchParams.get('limit') ?? 1000)))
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
        review.white.performance = 1500 // con 4 jugadas la app no da nivel (Fase 9 del análisis)
        await db.games.put({ id, source: 'lichess', playedAt: at, speed: 'blitz', white: 'yo', black: 'RivalSecreto', userColor: 'white', result: '1-0', moves, ...(practice && { practice: true }) })
        await db.reviews.put(review)
      }
      // Nivel 3.
      await db.xp.put({ id: `${at}:x`, at, day: new Date(at).toISOString().slice(0, 10), source: 'puzzle', amount: 230 })
    }, Date.now() - 3_600_000)

    await page.goto(`${URL}/?v=friends`)
    const card = page.getByTestId('friends-card')
    const entry = (who: string, what: string) => card.getByRole('article').filter({ hasText: who }).filter({ hasText: what })
    await expect(entry('Ana', 'Ha hecho un brillante')).toContainText('contra rival0')
    await expect(entry('Ana', 'Ha llegado a')).toContainText('1400de Elo en Lichess · Blitz')
    await expect(entry('Ana', '2 logros')).toContainText('Ojo táctico')
    await expect(card.getByText('Elo 1240')).toBeVisible()
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
    expect(await fits()).toBe(true)
    // Sin mi permiso no sube nada mío.
    expect(server.posted).toEqual([])
    expect(server.feats).toHaveLength(3)
    await card.scrollIntoViewIfNeeded()
    await page.screenshot({ path: info.outputPath('antes.png') })
    await card.getByRole('button', { name: 'Activar' }).click()
    await expect(entry('Yo (tú)', 'Has hecho un brillante')).toContainText('contra RivalSecreto')
    await expect(entry('Yo (tú)', 'Nivel 3')).toBeVisible()
    await expect(card.getByTestId('share-games')).toHaveCount(0)
    expect(new Set(server.posted.map((r) => r.key)).size).toBe(1)
    expect(Object.keys(server.posted[0]).sort()).toEqual(['fen', 'game', 'key', 'played_at', 'ply', 'uci', 'user_id'])
    const mine = server.games.filter((g) => g.user_id === ME)
    expect(mine).toHaveLength(1)
    expect(mine[0]).toMatchObject({ key: server.posted[0].game, classes: 'eeeeeea', moves: 'e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#' })
    expect(JSON.stringify(mine)).not.toContain('lichess:x')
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
    // Y luego sube de Elo.
    await page.getByTestId('friend-toast').getByRole('button', { name: 'Cerrar aviso' }).click()
    server.feats.push(server.feat(ANA, 'elo', 'chesscom:rapid:1250', 0))
    await expect(async () => {
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
      await expect(page.getByTestId('friend-toast')).toContainText('¡Ana ha llegado a 1250 de Elo en Chess.com!', { timeout: 800 })
    }).toPass()
    await page.getByTestId('friend-toast').getByRole('button', { name: 'Ver', exact: true }).click()

    const profile = page.getByTestId('friend-page')
    await expect(profile.getByRole('heading', { name: 'Ana', level: 1 })).toBeVisible()
    await expect(profile.getByTestId('friend-brilliants').getByRole('listitem')).toHaveCount(2)
    await expect(profile.getByText('1240')).toBeVisible()
    await page.waitForTimeout(500)
    await page.screenshot({ path: info.outputPath('perfil.png'), fullPage: true })
    expect(await fits()).toBe(true)
    // Sus partidas, de 20 en 20.
    const games = profile.getByTestId('friend-games').getByRole('listitem')
    await expect(games).toHaveCount(20)
    await profile.getByRole('button', { name: 'Ver más' }).click()
    await expect(games).toHaveCount(23)
    await games.first().getByRole('button').click()
    const game = page.getByTestId('friend-game')
    await expect(game.getByText('ana_lichess', { exact: true })).toBeVisible()
    await game.getByRole('button', { name: 'Última posición' }).click()
    await expect(game.locator('[aria-current="step"]')).toContainText('Dxf7#')
    await page.keyboard.press('ArrowLeft')
    await expect(game.locator('[aria-current="step"]')).toContainText('Cf6')
    await page.waitForTimeout(500)
    await page.screenshot({ path: info.outputPath('partida.png') })
    expect(await fits()).toBe(true)
    await game.getByRole('button', { name: 'Volver' }).click()
    // Un brillante abre su partida en esa jugada.
    await profile.getByRole('button', { name: 'Ver la jugada Ta8#' }).first().click()
    await expect(game.locator('[aria-current="step"]')).toContainText('Dxf7#')
    await game.getByRole('button', { name: 'Volver' }).click()
    await profile.getByRole('button', { name: 'Volver' }).click()

    // La partida se pone al día y mi brillante deja de serlo: se retira del tablón y se suben las clases nuevas.
    await page.evaluate(async () => {
      const load = (p: string) => import(/* @vite-ignore */ p)
      const { db } = await load('/src/lib/db.ts')
      const r = await db.reviews.get('lichess:x')
      await db.reviews.put({ ...r, analyzedAt: r.analyzedAt + 1, moves: r.moves.map((m: object) => ({ ...m, cls: 'good' })) })
      window.dispatchEvent(new Event('jaque:reviews'))
    })
    await expect.poll(() => server.brilliants.map((b) => b.user_id)).toEqual([ANA, ANA])
    expect(server.games.filter((g) => g.user_id === ME).at(-1)).toMatchObject({ classes: 'eeeeeee' })

    page.on('dialog', (d) => void d.accept())
    await card.getByText('Privacidad', { exact: true }).click()
    await card.getByRole('button', { name: 'Ocultar mi Elo y mis partidas' }).click()
    await expect(card.getByTestId('share-games')).toBeVisible()
    errors.check()
  })

test('amigos: con el enlace de invitación basta un nombre para verse en el tablón', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.setViewportSize({ width: 375, height: 740 })
  await skipOnboarding(page)
  const server = await fakeServer(page, { joined: false })
  await page.goto(`${URL}/?amigo=bbbbbb`)
  const friends = page.getByTestId('friends-card')
  await expect(friends.getByText('¡Te han invitado!')).toBeVisible()
  // Sin pulsar nada no se añade a nadie.
  expect(server.added).toEqual([])
  await friends.getByLabel('Tu nombre').fill('Yo')
  await page.waitForTimeout(400)
  await page.screenshot({ path: info.outputPath('entrar.png') })
  await friends.getByRole('button', { name: 'Aceptar la invitación' }).click()
  await expect(friends.getByRole('article').filter({ hasText: 'Ha hecho un brillante' })).toBeVisible()
  await expect(friends.getByTestId('friends-board').getByRole('listitem')).toHaveCount(2)
  expect(server.added).toEqual(['BBBBBB'])
  expect(server.cards[0]).toMatchObject({ name: 'Yo', share_games: true, share_feats: true })
  await page.waitForTimeout(600)
  await page.screenshot({ path: info.outputPath('dentro.png'), fullPage: true })
  await page.reload()
  await expect(friends.getByTestId('friends-board')).toBeVisible()
  await expect(friends.getByTestId('friend-invite')).toHaveCount(0)
  errors.check()
})

test('amigos: quien ya está acepta la invitación, invita con un enlace y pega el de otro', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: URL })
  await skipOnboarding(page)
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined }))
  const server = await fakeServer(page)
  server.cards.pop()
  await page.goto(`${URL}/?amigo=BBBBBB`)
  const friends = page.getByTestId('friends-card')
  await friends.getByRole('button', { name: 'Ahora no' }).click()
  await expect(friends.getByTestId('friend-invite')).toHaveCount(0)
  await friends.getByRole('button', { name: 'Invitar a un amigo' }).click()
  await expect(friends.getByText('Enlace copiado')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(`${URL}/?amigo=AAAAAA`)
  await friends.getByLabel('Código o enlace de un amigo').fill('¿Nos vemos? https://jaque-9e3.pages.dev/?amigo=BBBBBB')
  await friends.getByRole('button', { name: 'Añadir' }).click()
  await expect(friends.getByTestId('friends-board').getByRole('listitem')).toHaveCount(2)
  expect(server.added).toEqual(['BBBBBB'])
})

test('amigos: sin sesión, la invitación espera a que entres', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await skipOnboarding(page)
  await fakeServer(page, { signedIn: false })
  await page.goto(`${URL}/?amigo=BBBBBB`)
  const friends = page.getByTestId('friends-card')
  await expect(friends.getByText('¡Te han invitado!')).toBeVisible()
  await expect(friends.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await page.waitForTimeout(400)
  await page.screenshot({ path: info.outputPath('sin-sesion.png') })
  expect(await page.evaluate(() => localStorage.getItem('jaque:invite'))).toBe('BBBBBB')
})
