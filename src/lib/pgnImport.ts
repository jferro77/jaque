import { Chess } from './chessjs.ts'
import { chesscomOpeningName } from './external.ts'
import { readVariant, startOf } from './gameKind.ts'
import type { ImportedGame } from './types.ts'

/** Partidas pegadas en PGN (las de bots de Chess.com no están en su API). Lógica pura. */

export type PasteProblem = 'empty' | 'link' | 'many' | 'variant' | 'position' | 'invalid'
export type PastedGame = Omit<ImportedGame, 'userColor'> & {
  /** Color del bot, si el PGN dice cuál es. */
  botColor?: 'white' | 'black'
}

/** Rasgos de los PGN de variantes que no llevan `[Variant]` o no se pueden leer: cuatro jugadores, casa de piezas… */
const OTHER_RULES = /\[(StartFen4|RuleVariants|WhitePlayerBughouse)\b|(^|\s)(\d+\.+\s*)?[PNBRQ]?@[a-h][1-8]/

const BOT_NAME = /(^|[\s_-])bot$|^(computer|coach|stockfish|komodo|maia\d*|lichess ai)\b/i
const BOT_EVENT = /\b(computer|bots?|coach|ai)\b/i

/** Separa lo que se ha pegado en partidas (cada bloque de cabeceras empieza una). */
const countGames = (text: string) => (text.match(/^\s*\[Event\s/gm) ?? []).length

function speedOf(tc: string): Pick<ImportedGame, 'speed' | 'initialTime' | 'increment'> {
  if (tc.includes('/')) return { speed: 'daily' }
  const m = /^(\d+)(?:\+(\d+(?:\.\d+)?))?$/.exec(tc)
  if (!m || !Number(m[1])) return { speed: '' }
  const initialTime = Number(m[1])
  const increment = Number(m[2] ?? 0)
  const total = initialTime + 40 * increment
  return { speed: total < 180 ? 'bullet' : total < 600 ? 'blitz' : 'rapid', initialTime, increment }
}

function dateOf(h: Record<string, string>, now: number): number {
  const iso = (d?: string) => (/^\d{4}\.\d\d\.\d\d$/.test(d ?? '') ? d!.replace(/\./g, '-') : null)
  const utc = iso(h.UTCDate)
  const day = iso(h.Date) ?? utc
  const at = utc && /^\d\d:\d\d:\d\d$/.test(h.UTCTime ?? '') ? Date.parse(`${utc}T${h.UTCTime}Z`) : day ? Date.parse(`${day}T12:00:00`) : NaN
  return Number.isFinite(at) ? Math.min(at, now) : now
}

/** Huella corta y estable de un texto (FNV-1a doble): la misma partida pegada dos veces es la misma. */
export function fingerprint(text: string): string {
  let a = 0x811c9dc5
  let b = 0x1000193
  for (let i = 0; i < text.length; i++) {
    a = Math.imul(a ^ text.charCodeAt(i), 0x01000193)
    b = Math.imul(b ^ text.charCodeAt(i), 0x85ebca6b)
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36)
}

const known = (name?: string) => (name && name !== '?' ? name.trim().slice(0, 60) : '')

export function parsePgn(raw: string, now = Date.now()): { game: PastedGame } | { problem: PasteProblem } {
  // Las webs copian a veces espacios raros, comillas tipográficas o texto antes del PGN.
  const text = raw.replace(/\r\n?/g, '\n').replace(/[\u00a0\u200b\ufeff]/g, ' ').replace(/^(\s*\[\w+\s+)[“”](.*)[“”](\]\s*)$/gm, '$1"$2"$3').trim()
  if (!text) return { problem: 'empty' }
  if (countGames(text) > 1) return { problem: 'many' }
  const from = text.search(/^\s*\[\w+\s+"/m)
  const pgn = from > 0 ? text.slice(from) : text
  const tag = (name: string) => new RegExp(`^\\s*\\[${name}\\s+"([^"]*)"\\s*\\]`, 'im').exec(pgn)?.[1]
  const variant = readVariant(tag('Variant'))
  const body = pgn.replace(/\{[^}]*\}/g, ' ')
  if (!variant || OTHER_RULES.test(body)) return { problem: 'variant' }
  if (from < 0 && /https?:\/\/\S+/.test(text) && !/\b1\.\s*\S/.test(text.replace(/https?:\/\/\S+/g, ''))) return { problem: 'link' }
  const start = startOf(tag('FEN'), variant.is960)
  if (!start) return { problem: 'position' }

  const chess = new Chess()
  try {
    chess.loadPgn(pgn)
  } catch {
    return { problem: 'invalid' }
  }
  const moves = chess.history()
  if (!moves.length) return { problem: 'invalid' }
  const h = chess.getHeaders()
  const clocks = [...pgn.matchAll(/\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]/g)].map((m) => Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]))
  const speed = speedOf(h.TimeControl ?? '')
  const mate = chess.isCheckmate()
  const result = mate ? (chess.turn() === 'b' ? '1-0' : '0-1') : (['1-0', '0-1', '1/2-1/2'] as const).find((r) => r === h.Result) ?? (chess.isDraw() ? '1/2-1/2' : '*')
  const ending = `${h.Termination ?? ''}`.toLowerCase()
  const white = known(h.White)
  const black = known(h.Black)
  const isBot = (name: string, title?: string, type?: string) => BOT_NAME.test(name) || /^bot$/i.test(title ?? '') || /^program$/i.test(type ?? '')
  const bots = [isBot(white, h.WhiteTitle, h.WhiteType), isBot(black, h.BlackTitle, h.BlackType)]
  const bot = bots[0] || bots[1] || BOT_EVENT.test(h.Event ?? '')
  const rating = (v?: string) => (Number(v) > 0 ? Number(v) : undefined)
  const where = `${h.Site ?? ''} ${h.Link ?? ''}`
  const site = /chess\.com/i.test(where) ? 'chesscom' : /lichess/i.test(where) ? 'lichess' : undefined
  const eco = /^[A-E]\d\d$/.test(h.ECO ?? '') ? h.ECO : undefined
  const slug = h.ECOUrl?.split('/').pop()
  const opening = known(h.Opening) || (slug ? chesscomOpeningName(slug) : '')
  return {
    game: {
      id: `pgn:${fingerprint([start.startFen ?? '', white, black, ...moves].join(' '))}`,
      source: 'pgn',
      playedAt: dateOf(h, now),
      ...speed,
      white: white || '?',
      black: black || '?',
      whiteRating: rating(h.WhiteElo),
      blackRating: rating(h.BlackElo),
      result,
      ...(!start.startFen && { eco, opening: opening || undefined }),
      moves,
      clocks: speed.initialTime && clocks.length === moves.length ? clocks : undefined,
      termination: mate ? 'mate' : /time|tiempo/.test(ending) ? 'timeout' : /resign|abandon/.test(ending) ? 'resign' : undefined,
      ...start,
      ...(bot && { bot: true }),
      ...(site && { site }),
      ...(bots[0] !== bots[1] && { botColor: bots[0] ? ('white' as const) : ('black' as const) }),
    },
  }
}

/** Con qué color jugaste, si se sabe: por tu nombre en alguna web (o en una pegada antes) o porque el otro es un bot. */
export function guessColor(g: PastedGame, myNames: string[]): 'white' | 'black' | null {
  const mine = new Set(myNames.map((n) => n.toLowerCase()))
  const [w, b] = [mine.has(g.white.toLowerCase()), mine.has(g.black.toLowerCase())]
  if (w !== b) return w ? 'white' : 'black'
  return g.botColor ? (g.botColor === 'white' ? 'black' : 'white') : null
}

/** ¿Es la misma partida? (pegada e importada, o pegada otra vez) */
export const sameGame = (a: Pick<ImportedGame, 'moves' | 'startFen' | 'white' | 'black'>, b: typeof a): boolean =>
  a.moves.length === b.moves.length &&
  a.startFen === b.startFen &&
  a.white.toLowerCase() === b.white.toLowerCase() &&
  a.black.toLowerCase() === b.black.toLowerCase() &&
  a.moves.every((m, i) => m === b.moves[i])
