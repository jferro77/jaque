import { Chess } from './chessjs.ts'
import type { ImportedGame, LinkedAccount } from './db'
import { readVariant, startOf } from './gameKind.ts'
import { levelForRating } from './levels.ts'
import { t } from '../i18n/index.ts'

/** Integración con Lichess (OAuth PKCE, sin registrar app) y Chess.com (API pública por usuario). */

const LICHESS = 'https://lichess.org'
export const LICHESS_CLIENT_ID = 'jaque-app'

// ---------- Usuario ----------

/** Usuarios válidos en Lichess y Chess.com: letras, números, guion y guion bajo (2–30). */
export const USERNAME_RE = /^[A-Za-z0-9_-]{2,30}$/

/** Por qué no vale un usuario (texto para mostrar junto al campo), o `null` si es válido. */
export function usernameProblem(raw: string): string | null {
  const u = raw.trim()
  if (USERNAME_RE.test(u)) return null
  if (!u) return t('Escribe tu usuario.')
  if (/\s/.test(u)) return t('El usuario no lleva espacios.')
  if (u.includes('@')) return t('Es el nombre de usuario, no el correo.')
  if (u.length < 2) return t('Demasiado corto: al menos 2 caracteres.')
  if (u.length > 30) return t('Demasiado largo: como mucho 30 caracteres.')
  return t('Solo letras sin tildes, números, «-» y «_».')
}

function checkUsername(raw: string): string {
  const problem = usernameProblem(raw)
  if (problem) throw new Error(problem)
  return raw.trim()
}

// ---------- PKCE ----------

function base64url(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function randomToken(bytes = 32): string {
  return base64url(crypto.getRandomValues(new Uint8Array(bytes)))
}

export async function pkceChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return base64url(new Uint8Array(digest))
}

export function lichessAuthUrl(p: { redirectUri: string; challenge: string; state: string }): string {
  const q = new URLSearchParams({
    response_type: 'code',
    client_id: LICHESS_CLIENT_ID,
    redirect_uri: p.redirectUri,
    code_challenge_method: 'S256',
    code_challenge: p.challenge,
    state: p.state,
  })
  return `${LICHESS}/oauth?${q}`
}

export async function lichessExchangeCode(code: string, verifier: string, redirectUri: string): Promise<string> {
  const res = await fetch(`${LICHESS}/api/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      code_verifier: verifier,
      redirect_uri: redirectUri,
      client_id: LICHESS_CLIENT_ID,
    }),
  })
  if (!res.ok) throw new Error(t('Lichess rechazó la autorización ({status}).', { status: res.status }))
  return (await res.json()).access_token as string
}

/** Lee la cuenta con el token y lo revoca: solo necesitamos el usuario (las partidas son públicas). */
export async function lichessAccount(token: string, now = Date.now()): Promise<LinkedAccount> {
  const auth = { Authorization: `Bearer ${token}` }
  const res = await fetch(`${LICHESS}/api/account`, { headers: auth })
  if (!res.ok) throw new Error(t('No se pudo leer la cuenta de Lichess ({status}).', { status: res.status }))
  const acc = await res.json()
  fetch(`${LICHESS}/api/token`, { method: 'DELETE', headers: auth }).catch(() => {})
  return { id: 'lichess', username: acc.username, ratings: lichessRatings(acc.perfs ?? {}), updatedAt: now }
}

export function lichessRatings(perfs: Record<string, { rating?: number; games?: number }>) {
  const out: LinkedAccount['ratings'] = {}
  for (const k of ['bullet', 'blitz', 'rapid', 'classical', 'correspondence', 'puzzle']) {
    const p = perfs[k]
    if (p?.rating) out[k] = { rating: p.rating, games: p.games ?? 0 }
  }
  return out
}

/** Cuenta pública de Lichess (sin token): sirve para refrescar los ratings de una cuenta ya conectada. */
export async function lichessPublicAccount(username: string, now = Date.now()): Promise<LinkedAccount> {
  username = checkUsername(username)
  const res = await fetch(`${LICHESS}/api/user/${encodeURIComponent(username)}`)
  if (res.status === 404) throw new Error(t('Ese usuario no existe en Lichess.'))
  if (!res.ok) throw new Error(t('No se pudo leer la cuenta de Lichess ({status}).', { status: res.status }))
  const acc = await res.json()
  return { id: 'lichess', username: acc.username ?? username, ratings: lichessRatings(acc.perfs ?? {}), updatedAt: now }
}

interface LichessGameJson {
  id: string
  variant?: string
  /** Solo en 960 y «desde una posición». */
  initialFen?: string
  speed?: string
  createdAt: number
  status?: string
  winner?: 'white' | 'black'
  moves?: string
  opening?: { eco?: string; name?: string }
  clocks?: number[]
  clock?: { initial: number; increment: number }
  players: Record<'white' | 'black', { user?: { name?: string; title?: string }; rating?: number; aiLevel?: number }>
}

export function parseLichessGame(g: LichessGameJson, username: string): ImportedGame | null {
  const variant = readVariant(g.variant)
  if (!variant || !g.moves) return null
  const start = startOf(g.initialFen, variant.is960)
  if (!start) return null
  if (g.status && ['created', 'started', 'aborted', 'noStart', 'unknownFinish'].includes(g.status)) return null
  const nameOf = (p: LichessGameJson['players']['white']) => p.user?.name ?? (p.aiLevel ? `Stockfish ${p.aiLevel}` : '?')
  const white = nameOf(g.players.white)
  const black = nameOf(g.players.black)
  const moves = g.moves.split(' ').filter(Boolean)
  if (start.startFen && !playable(start.startFen, moves)) return null
  const bot = Object.values(g.players).some((p) => p.aiLevel || p.user?.title === 'BOT')
  return {
    id: `lichess:${g.id}`,
    source: 'lichess',
    playedAt: g.createdAt,
    speed: g.speed ?? '',
    white,
    black,
    whiteRating: g.players.white.rating,
    blackRating: g.players.black.rating,
    userColor: white.toLowerCase() === username.toLowerCase() ? 'white' : 'black',
    result: g.winner === 'white' ? '1-0' : g.winner === 'black' ? '0-1' : '1/2-1/2',
    ...(!start.startFen && { eco: g.opening?.eco, opening: g.opening?.name }),
    ...start,
    ...(bot && { bot }),
    moves,
    // Lichess puede dar un reloj más que jugadas: nos quedamos con uno por media jugada.
    clocks: g.clocks && g.clocks.length >= moves.length ? g.clocks.slice(0, moves.length).map((c) => c / 100) : undefined,
    initialTime: g.clock?.initial,
    increment: g.clock?.increment,
    termination: g.status === 'outoftime' ? 'timeout' : g.status,
  }
}

/** ¿Se puede reproducir entera desde esa posición? */
function playable(fen: string, moves: string[]): boolean {
  try {
    const chess = new Chess(fen)
    for (const m of moves) chess.move(m)
    return true
  } catch {
    return false
  }
}

export async function lichessGames(username: string, max = 100): Promise<ImportedGame[]> {
  const q = new URLSearchParams({ max: String(max), moves: 'true', opening: 'true', clocks: 'true', perfType: 'bullet,blitz,rapid,classical,correspondence,chess960' })
  const res = await fetch(`${LICHESS}/api/games/user/${encodeURIComponent(username)}?${q}`, {
    headers: { Accept: 'application/x-ndjson' },
  })
  if (!res.ok) throw new Error(t('No se pudieron descargar las partidas de Lichess ({status}).', { status: res.status }))
  const text = await res.text()
  return text
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => parseLichessGame(JSON.parse(l), username))
    .filter((g): g is ImportedGame => g !== null)
}

// ---------- Chess.com ----------

const CHESSCOM = 'https://api.chess.com/pub/player'

export async function chesscomAccount(username: string, now = Date.now()): Promise<LinkedAccount> {
  username = checkUsername(username)
  const u = encodeURIComponent(username.trim().toLowerCase())
  const res = await fetch(`${CHESSCOM}/${u}/stats`)
  if (res.status === 404) throw new Error(t('Ese usuario no existe en Chess.com.'))
  if (!res.ok) throw new Error(t('No se pudo leer Chess.com ({status}).', { status: res.status }))
  return { id: 'chesscom', username: username.trim(), ratings: chesscomRatings(await res.json()), updatedAt: now }
}

type ChesscomStats = Record<string, { last?: { rating?: number }; record?: { win?: number; loss?: number; draw?: number }; highest?: { rating?: number } }>

export function chesscomRatings(stats: ChesscomStats) {
  const out: LinkedAccount['ratings'] = {}
  const map: Record<string, string> = { chess_bullet: 'bullet', chess_blitz: 'blitz', chess_rapid: 'rapid', chess_daily: 'daily' }
  for (const [k, name] of Object.entries(map)) {
    const s = stats[k]
    if (s?.last?.rating) {
      const r = s.record ?? {}
      out[name] = { rating: s.last.rating, games: (r.win ?? 0) + (r.loss ?? 0) + (r.draw ?? 0) }
    }
  }
  if (stats.tactics?.highest?.rating) out.puzzle = { rating: stats.tactics.highest.rating, games: 0 }
  return out
}

interface ChesscomGameJson {
  uuid?: string
  url: string
  pgn?: string
  rules?: string
  time_class?: string
  end_time: number
  eco?: string
  white: { username: string; rating?: number; result: string }
  black: { username: string; rating?: number; result: string }
}

/** "Pirc-Defense-Main-Line...5.g3-O-O" → "Pirc Defense Main Line" (sin la cola de jugadas). */
export function chesscomOpeningName(slug: string): string {
  const full = decodeURIComponent(slug).replace(/-/g, ' ').trim()
  const name = full.replace(/(\.\.\.| )?\d+\.(\.\.)?.*$/, '').replace(/\.+$/, '').trim()
  return name || full
}

export function parseChesscomGame(g: ChesscomGameJson, username: string): ImportedGame | null {
  // El resto de variantes (cuatro jugadores, casa de piezas, tres jaques…) tiene otras reglas: el motor no las entiende.
  const variant = readVariant(g.rules)
  if (!variant || !g.pgn) return null
  const chess = new Chess()
  try {
    chess.loadPgn(g.pgn)
  } catch {
    return null
  }
  const moves = chess.history()
  if (!moves.length) return null
  const headers = chess.getHeaders()
  const start = startOf(headers.FEN, variant.is960)
  if (!start) return null
  const clocks = [...g.pgn.matchAll(/\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]/g)].map(
    (m) => Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]),
  )
  const [base, inc] = (headers.TimeControl ?? '').split('+').map(Number)
  // Las partidas diarias ("1/86400") no tienen reloj útil: se ignora.
  const realtime = Number.isFinite(base) && !headers.TimeControl?.includes('/')
  const loser = g.white.result === 'win' ? g.black.result : g.white.result
  const openingSlug = g.eco?.split('/').pop()
  return {
    id: `chesscom:${g.uuid ?? g.url.split('/').pop()}`,
    source: 'chesscom',
    playedAt: g.end_time * 1000,
    speed: g.time_class ?? '',
    white: g.white.username,
    black: g.black.username,
    whiteRating: g.white.rating,
    blackRating: g.black.rating,
    userColor: g.white.username.toLowerCase() === username.toLowerCase() ? 'white' : 'black',
    result: g.white.result === 'win' ? '1-0' : g.black.result === 'win' ? '0-1' : '1/2-1/2',
    ...(!start.startFen && { eco: headers.ECO || undefined, opening: openingSlug ? chesscomOpeningName(openingSlug) : undefined }),
    ...start,
    moves,
    clocks: realtime && clocks.length === moves.length ? clocks : undefined,
    initialTime: realtime ? base : undefined,
    increment: Number.isFinite(inc) ? inc : undefined,
    termination: loser === 'timeout' ? 'timeout' : loser === 'checkmated' ? 'mate' : loser === 'resigned' ? 'resign' : loser,
  }
}

/** Partidas de los últimos `months` archivos mensuales (los más recientes primero). */
export async function chesscomGames(username: string, months = 2): Promise<ImportedGame[]> {
  const u = encodeURIComponent(username.trim().toLowerCase())
  const res = await fetch(`${CHESSCOM}/${u}/games/archives`)
  if (res.status === 404) throw new Error(t('Ese usuario no existe en Chess.com.'))
  if (!res.ok) throw new Error(t('No se pudieron leer las partidas de Chess.com ({status}).', { status: res.status }))
  const archives: string[] = (await res.json()).archives ?? []
  const out: ImportedGame[] = []
  for (const url of archives.slice(-months).reverse()) {
    const r = await fetch(url)
    if (!r.ok) continue
    for (const g of (await r.json()).games ?? []) {
      const parsed = parseChesscomGame(g, username)
      if (parsed) out.push(parsed)
    }
  }
  return out
}

// ---------- Nivel sugerido ----------

const PREFERRED = ['rapid', 'classical', 'blitz', 'daily', 'correspondence', 'bullet']
const MIN_GAMES = 10

/**
 * Rating en la escala de los niveles de la app (aprox. FIDE/club).
 * Aproximación: Chess.com ≈ escala de la app; Lichess (Glicko-2, empieza en 1500) ≈ 300 puntos más alto.
 * Calibrar con datos reales.
 */
export function estimateRating(links: LinkedAccount[]): number | null {
  const estimates = links.map(accountRating).filter((r): r is AccountRating => r !== null)
  if (!estimates.length) return null
  return Math.round(estimates.reduce((a, b) => a + b.rating, 0) / estimates.length)
}

export interface AccountRating {
  /** En la escala de la app. */
  rating: number
  /** Ritmo usado (rapid, blitz…) y su rating original en la plataforma. */
  key: string
  original: number
  games: number
}

/** Rating de una cuenta en la escala de la app, con el ritmo más representativo (o null si no tiene). */
export function accountRating(l: LinkedAccount): AccountRating | null {
  const key = PREFERRED.find((k) => (l.ratings[k]?.games ?? 0) >= MIN_GAMES) ?? PREFERRED.find((k) => l.ratings[k])
  if (!key) return null
  const r = l.ratings[key]
  return { rating: l.id === 'lichess' ? Math.max(0, r.rating - 300) : r.rating, key, original: r.rating, games: r.games }
}

export function suggestedLevel(links: LinkedAccount[]) {
  const r = estimateRating(links)
  return r === null ? null : { rating: r, level: levelForRating(r) }
}
