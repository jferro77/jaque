import { friendlyError } from '../../lib/format'
import { Chess } from 'chess.js'
import { useSyncExternalStore } from 'react'
import { analyzeGame } from '../../lib/analyzeGame'
import { sanLineToUci } from '../../lib/chess'
import { db, getSetting, gradeCard } from '../../lib/db'
import { refreshGameStats } from '../../lib/gameStatsCache'
import { fetchJson } from '../../lib/fetchJson'
import { findDeviation } from '../../lib/deviations'
import { mistakePuzzles } from '../../lib/insights'
import { openingCardId } from '../../lib/openings'
import { bookPositions, REVIEW_VERSION, type GameReview } from '../../lib/review'
import { newSrsCard, Rating } from '../../lib/srs'
import { createEngine, type Engine } from '../engine/engine'

/**
 * Análisis por lotes: una instancia propia de Stockfish (Web Worker) recorre las partidas pendientes,
 * guarda cada revisión (no se reanaliza), crea los puzzles de tus errores y marca para repaso las
 * desviaciones de tu repertorio.
 */

export const REVIEWS_EVENT = 'jaque:reviews'
/** Una partida acaba de analizarse (detail: id de la partida). */
export const ANALYZED_EVENT = 'jaque:analyzed'

export interface AnalysisSettings {
  /** Máximo de partidas (las más recientes) que se analizan. */
  limit: number
  depth: number
}
export const DEFAULT_ANALYSIS: AnalysisSettings = { limit: 20, depth: 12 }

export interface QueueState {
  running: boolean
  total: number
  done: number
  current?: string
  /** Progreso de la partida actual (0..1). */
  partial: number
  error?: string
}

let state: QueueState = { running: false, total: 0, done: 0, partial: 0 }
const listeners = new Set<() => void>()
const set = (s: Partial<QueueState>) => {
  state = { ...state, ...s }
  listeners.forEach((l) => l())
}
export function useQueue(): QueueState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

let bookP: Promise<Set<string>> | null = null
export function loadBookEpds(): Promise<Set<string>> {
  if (!bookP) {
    const p = fetchJson<{ openings: string[][] }>(`${import.meta.env.BASE_URL}data/openings.json`, 'las aperturas').then((d) =>
      bookPositions(d.openings.map((o) => o[3].split(' '))),
    )
    bookP = p
    p.catch(() => {
      if (bookP === p) bookP = null
    })
  }
  return bookP
}

/** Partidas sin revisión (o con una versión antigua), las más recientes primero, hasta el límite. */
export async function pendingGames(limit: number) {
  const games = await db.games.orderBy('playedAt').reverse().limit(limit).toArray()
  const reviews = await db.reviews.bulkGet(games.map((g) => g.id))
  return games.filter((_, i) => !reviews[i] || reviews[i]!.version !== REVIEW_VERSION)
}

let abort: AbortController | null = null
let engine: Engine | null = null

export function cancelAnalysis() {
  abort?.abort()
}

/** Analiza las partidas indicadas (o las pendientes según los ajustes). */
export async function runAnalysis(ids?: string[]) {
  if (state.running) return
  const settings = await getSetting<AnalysisSettings>('analysis', DEFAULT_ANALYSIS)
  const games = ids
    ? ((await db.games.bulkGet(ids)).filter(Boolean) as Awaited<ReturnType<typeof pendingGames>>)
    : await pendingGames(settings.limit)
  if (!games.length) return
  abort = new AbortController()
  set({ running: true, total: games.length, done: 0, partial: 0, error: undefined })
  engine ??= createEngine()
  const eng = engine
  try {
    const bookEpds = await loadBookEpds()
    for (const g of games) {
      set({ current: g.id, partial: 0 })
      const review = await analyzeGame(g, (fen) => eng.lines(fen, settings.depth, 2), {
        bookEpds,
        depth: settings.depth,
        signal: abort.signal,
        onProgress: (d, t) => set({ partial: d / t }),
      })
      await saveReview(g.id, review)
      set({ done: state.done + 1 })
      window.dispatchEvent(new CustomEvent<string>(ANALYZED_EVENT, { detail: g.id }))
      window.dispatchEvent(new Event(REVIEWS_EVENT))
    }
  } catch (e) {
    if ((e as Error).name !== 'AbortError') set({ error: friendlyError(e, { fallback: 'El análisis se detuvo por un error. Vuelve a intentarlo.' }) })
    eng.stop()
  } finally {
    set({ running: false, current: undefined, partial: 0 })
    abort = null
    window.dispatchEvent(new Event(REVIEWS_EVENT))
  }
}

async function saveReview(gameId: string, review: GameReview) {
  const g = await db.games.get(gameId)
  if (!g) return
  const now = new Date()
  await db.reviews.put(review)
  await refreshGameStats()
  // Puzzles de tus errores (si ya existían se conservan con su tarjeta).
  for (const p of mistakePuzzles(g, review, now.getTime())) {
    if (await db.mistakes.get(p.id)) continue
    await db.mistakes.put(p)
    const cardId = `mistake:${p.id}`
    if (!(await db.cards.get(cardId))) await db.cards.put(newSrsCard('mistake', cardId, p.id, now))
  }
  // Desviaciones de tu repertorio → la jugada vuelve a repaso.
  try {
    const lines = await db.repertoire.toArray()
    const dev = findDeviation(sanLineToUci(new Chess().fen(), g.moves.slice(0, 30)), g.userColor, lines)
    if (dev) await gradeCard('opening', openingCardId(dev.lineId, dev.ply), dev.lineId, Rating.Again)
  } catch {
    /* partida con jugadas raras: se ignora */
  }
}
