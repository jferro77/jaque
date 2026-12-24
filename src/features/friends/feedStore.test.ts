import 'fake-indexeddb/auto'
import { beforeEach, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>
/** Servidor simulado: tablas en memoria, con las claves repetidas descartadas o sustituidas. */
const tables: Record<string, Row[]> = {}
const calls: string[] = []
const from = (name: string) => ({
  upsert: async (rows: Row[], { ignoreDuplicates }: { ignoreDuplicates: boolean }) => {
    calls.push(`+${rows.length} ${name}`)
    for (const r of rows) {
      const i = tables[name].findIndex((x) => x.key === r.key)
      if (i < 0) tables[name].push(r)
      else if (!ignoreDuplicates) tables[name][i] = r
    }
    return { error: null }
  },
  delete: () => ({
    eq: (_: string, user: string) => ({
      in: async (_: string, keys: string[]) => {
        calls.push(`-${keys.length} ${name}`)
        tables[name] = tables[name].filter((r) => r.user_id !== user || !keys.includes(String(r.key)))
        return { error: null }
      },
    }),
  }),
})
vi.mock('./friendsStore', () => ({
  client: async () => ({ from }),
  sharingSince: () => 'ayer',
  fail: () => {
    throw new Error('servidor')
  },
}))
const store = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })

const { db } = await import('../../lib/db')
const { buildReview, REVIEW_VERSION } = await import('../../lib/review')
const { publishMine } = await import('./feedStore')

const MOVES = ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#']
const ev = { depth: 12, lines: [{ cp: 0, pv: ['e2e4'] }] }
async function put(id: string, brilliant: number | null, at = 1, version = REVIEW_VERSION) {
  const r = buildReview({ gameId: id, moves: MOVES, evals: [...MOVES.map(() => ev), { lines: [], depth: 0 }], bookPlies: 0, result: '1-0' }, 12, at)
  r.moves.forEach((m, i) => (m.cls = i === brilliant ? 'brilliant' : 'good'))
  await db.games.put({ id, source: 'lichess', playedAt: 1, speed: 'blitz', white: 'a', black: 'b', userColor: 'white', result: '1-0', moves: MOVES })
  await db.reviews.put({ ...r, version })
}
const plies = () => tables.friend_brilliants.map((r) => r.ply)
const classes = () => tables.friend_games.map((r) => r.classes)

beforeEach(async () => {
  store.clear()
  calls.length = 0
  tables.friend_games = []
  tables.friend_brilliants = []
  await Promise.all(db.tables.map((t) => t.clear()))
})

it('un brillante que deja de serlo se retira, y las clases de la partida se vuelven a subir', async () => {
  await put('lichess:x', 6)
  await put('lichess:y', 2)
  await publishMine('yo')
  expect(plies().sort()).toEqual([2, 6])
  calls.length = 0
  await publishMine('yo')
  expect(calls).toEqual([]) // sin cambios no se sube nada
  await put('lichess:x', null, 2)
  await publishMine('yo')
  expect(plies()).toEqual([2])
  expect(classes().sort()).toEqual(['eeaeeee', 'eeeeeee'])
  // Quedarse sin ninguno también cuenta.
  await put('lichess:y', null, 2)
  await publishMine('yo')
  expect(plies()).toEqual([])
})

it('no retira los de una partida que ya no está aquí ni los que subió otro dispositivo', async () => {
  await put('lichess:x', 6)
  await publishMine('yo')
  tables.friend_brilliants.push({ user_id: 'yo', key: 'de-otro', ply: 4 })
  await put('lichess:z', null)
  await db.games.delete('lichess:x')
  await publishMine('yo')
  expect(plies()).toEqual([6, 4])
})

it('si otro dispositivo retira uno, este no lo vuelve a poner (avisaría otra vez a los amigos)', async () => {
  await put('lichess:x', 6)
  await publishMine('yo')
  tables.friend_brilliants = []
  await put('lichess:y', 2)
  await publishMine('yo')
  expect(plies()).toEqual([2])
})

it('un análisis antiguo ya subido no se repite al actualizar la app; uno puesto al día, sí', async () => {
  await put('lichess:vieja', null, 1, REVIEW_VERSION - 5)
  await put('lichess:nueva', null)
  store.set('jaque:friendsSent', JSON.stringify({ who: 'yo:ayer', ids: ['lichess:vieja:1', 'lichess:nueva:1'] }))
  await publishMine('yo')
  expect(calls).toEqual(['+1 friend_games'])
})

it('lo que cambia con una subida en marcha se sube al acabar', async () => {
  await put('lichess:x', 6)
  const first = publishMine('yo')
  await put('lichess:x', null, 2)
  await publishMine('yo')
  await first
  expect(classes()).toEqual(['eeeeeee'])
  expect(plies()).toEqual([])
})
