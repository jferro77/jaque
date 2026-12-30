import { friendlyError } from '../../lib/format'
import { Chess } from '../../lib/chessjs'
import { useSyncExternalStore } from 'react'
import { analyzeWithEvals } from '../../lib/analyzeGame'
import { sanLineToUci, uciLineToSan } from '../../lib/chess'
import { db, getSetting, gradeCard } from '../../lib/db'
import { refreshGameStats } from '../../lib/gameStatsCache'
import { fetchJson } from '../../lib/fetchJson'
import { findDeviation, isOpeningChoice } from '../../lib/deviations'
import { isTrapRep } from '../../content/guideIndex'
import { startsOfRep } from '../../content/openingIndex'
import { recordReplies } from '../openings/replyStore'
import { mistakePuzzles } from '../../lib/insights'
import { openingCardId } from '../../lib/openings'
import { packEvals, reclassify, RULES_KEY } from '../../lib/gameEvals'
import { stableStringify } from '../../lib/syncSpecs'
import { bookPositions, REVIEW_VERSION, type GameReview, type PositionEval } from '../../lib/review'
import { newSrsCard, Rating } from '../../lib/srs'
import { batteryPause, batteryPauseMessage, parseBatteryPause, type BatteryInfo, type BatteryPause } from '../../lib/analyzeAll'
import { EnginePool } from '../engine/enginePool'
import { analysisPlan, analysisWorkers, currentDevice, defaultDepth, SAFETY_MOVETIME_MS } from '../../lib/device'
import { addGameTiming, heapMB, readPerf, writePerf } from '../../lib/perf'
import type { ImportedGame } from '../../lib/db'
import { t } from '../../i18n'

/**
 * Análisis por lotes: varios Stockfish propios a la vez (Web Workers, `EnginePool`) recorren las partidas pendientes,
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
  /** El usuario eligió la profundidad a mano; si no, se usa la recomendada (que subió en el arreglo de 2026-12-21). */
  depthChosen?: boolean
}
/** Ajustes por defecto: la profundidad depende del dispositivo (10 en gama baja, 14 en el móvil y 16 en el ordenador). */
export function defaultAnalysis(): AnalysisSettings {
  return { limit: 20, depth: defaultDepth(currentDevice()) }
}
export async function analysisSettings(): Promise<AnalysisSettings> {
  const s = await getSetting<AnalysisSettings>('analysis', defaultAnalysis())
  return s.depthChosen ? s : { ...s, depth: defaultAnalysis().depth }
}

/**
 * Analiza una partida con profundidad adaptativa (las candidatas a «Gran jugada»/«Brillante» se repasan a 16, con tope de tiempo)
 * y guarda cuánto tardó en las mediciones de este dispositivo (Cuenta → Acerca de → Rendimiento).
 */
async function analyzeOne(eng: EnginePool, g: ImportedGame, depth: number, bookEpds: Set<string>, signal: AbortSignal) {
  const plan = analysisPlan(currentDevice(), depth)
  const t0 = performance.now()
  let positions = 0
  let deepPositions = 0
  let deepMs = 0
  let heapPeak = readPerf().heapPeakMB ?? 0
  const { review, evals } = await analyzeWithEvals(
    g,
    async (fen, d, lane, { fresh, only, deep } = {}) => {
      const t = performance.now()
      const r = await eng.lines(fen, d, only ? 1 : plan.lines, { fresh, only, nodes: deep ? plan.deepNodes : plan.baseNodes, movetime: SAFETY_MOVETIME_MS }, lane)
      if (!deep) {
        if (!only) positions++
      } else {
        if (!only) deepPositions++
        deepMs += performance.now() - t
      }
      return r
    },
    { bookEpds, depth, deepDepth: plan.deepDepth, lanes: plan.lanes, deepLimits: plan.deepLimits, signal, onProgress: (d, t) => set({ partial: d / t }) },
  )
  const seconds = (performance.now() - t0) / 1000
  heapPeak = Math.max(heapPeak, heapMB() ?? 0)
  const stats = addGameTiming(readPerf(), { seconds, positions, deepPositions, deepSeconds: deepMs / 1000, depth, at: Date.now() })
  writePerf({ ...stats, heapPeakMB: heapPeak || undefined })
  return { review, evals, seconds }
}

export const workers = () => analysisWorkers(currentDevice())

export interface QueueState {
  running: boolean
  /** 'all': «Analizar todas» (total = todas las importadas, done = las ya analizadas). */
  mode?: 'batch' | 'all'
  total: number
  done: number
  current?: string
  /** Progreso de la partida actual (0..1). */
  partial: number
  /** Segundos por partida medidos en esta sesión (para la estimación). */
  secPerGame?: number
  error?: string
  /** Aviso al pausarse solo (batería). */
  notice?: string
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
    const p = fetchJson<{ openings: string[][] }>(`${import.meta.env.BASE_URL}data/openings.json`, t('las aperturas')).then((d) =>
      bookPositions(d.openings.map((o) => o[3].split(' '))),
    )
    bookP = p
    p.catch(() => {
      if (bookP === p) bookP = null
    })
  }
  return bookP
}

/** Partidas ya analizadas (solo las claves: los análisis pesan). */
const reviewedIds = async () => new Set((await db.reviews.toCollection().primaryKeys()) as string[])

/** Partidas sin revisión (una de otra versión también vale: no se repite), las más recientes primero, hasta el límite. */
export async function pendingGames(limit: number) {
  const games = await db.games.orderBy('playedAt').reverse().limit(limit).toArray()
  const done = await reviewedIds()
  return games.filter((g) => !done.has(g.id))
}

let abort: AbortController | null = null
let engine: EnginePool | null = null
/** Hay un análisis en marcha o arrancando (`state.running` tarda en ponerse: lee antes los ajustes). */
let busy = false

/**
 * Cierra los motores del análisis por lotes al terminar: cada worker de Stockfish ocupa ~160 MB (medido; el Hash no
 * influye) y volver a crearlo cuesta ~150 ms. Así no se queda ocupando memoria del móvil cuando no se usa.
 */
function releaseEngine() {
  engine?.terminate()
  engine = null
}

/** Para ya: los motores se cierran sin esperar a que acaben la posición (a prof. 16, hasta 4 s). */
export function cancelAnalysis() {
  abort?.abort()
  if (abort) engine?.terminate()
}

// ---------- «Analizar todas» ----------
// Se guarda en este dispositivo (no se sincroniza): 'running' se reanuda al abrir la app; 'paused' espera al
// usuario; 'battery' se reanuda sola al enchufar el móvil.
const ALL_KEY = 'jaque:analyzeAll'
const SAVER_KEY = 'jaque:analyzeAllSaver'
/** Motivo de la pausa por batería (JQ-012): sin él, al recargar se veía «pausado» sin saber por qué. */
const BATTERY_KEY = 'jaque:analyzeAllBattery'
export type AllStatus = 'running' | 'paused' | 'battery' | null
export const allStatus = (): AllStatus => (localStorage.getItem(ALL_KEY) as AllStatus) || null
const setAll = (v: AllStatus, reason?: BatteryPause) => {
  if (v) localStorage.setItem(ALL_KEY, v)
  else localStorage.removeItem(ALL_KEY)
  if (v === 'battery' && reason) localStorage.setItem(BATTERY_KEY, JSON.stringify(reason))
  else localStorage.removeItem(BATTERY_KEY)
  set({}) // la interfaz vuelve a leer el estado
}
/** Aviso de la pausa por batería guardada (al abrir la app). */
function savedBatteryNotice(): string | undefined {
  try {
    if (allStatus() !== 'battery') return undefined
    const p = parseBatteryPause(localStorage.getItem(BATTERY_KEY))
    return p ? batteryPauseMessage(p) : undefined
  } catch {
    return undefined // sin localStorage (tests, modo privado estricto)
  }
}
/** Opción «solo con el cargador». */
export const batterySaver = () => localStorage.getItem(SAVER_KEY) === '1'
export const setBatterySaver = (on: boolean) => {
  if (on) localStorage.setItem(SAVER_KEY, '1')
  else localStorage.removeItem(SAVER_KEY)
  set({})
}

type BatteryManager = BatteryInfo & EventTarget
const battery = (): Promise<BatteryManager | null> =>
  ((navigator as Navigator & { getBattery?: () => Promise<BatteryManager> }).getBattery?.() ?? Promise.resolve(null)).catch(() => null)

let batteryWatch = false
async function watchBattery() {
  if (batteryWatch) return
  batteryWatch = true
  const b = await battery()
  b?.addEventListener('chargingchange', () => {
    if (b.charging && allStatus() === 'battery') {
      setAll('running')
      void runAll()
    }
  })
}

/** Empieza (o reanuda) a analizar todas las partidas, de la más reciente a la más antigua, sin tope. */
export function analyzeAll() {
  setAll('running')
  set({ notice: undefined })
  void runAll()
}

/** Pausa «Analizar todas» (la partida a medias se repite al reanudar). */
export function pauseAll() {
  setAll('paused')
  cancelAnalysis()
}

/** Deja de analizar todas y olvida el estado. */
export function stopAll() {
  setAll(null)
  cancelAnalysis()
}

/** Al abrir la app: si «Analizar todas» estaba en marcha, sigue donde iba; si se pausó por batería, dice por qué. */
export function resumeAnalyzeAll() {
  if (allStatus() === 'running') void runAll()
  else if (allStatus() === 'battery') {
    set({ notice: savedBatteryNotice() })
    // Si se enchufó con la app cerrada no llega `chargingchange`: se reanuda ya.
    void battery().then((b) => {
      if (b?.charging && allStatus() === 'battery') {
        setAll('running')
        void runAll()
      }
    })
  }
  if (allStatus()) void watchBattery()
}

/** Ids de las partidas por analizar, de la más reciente a la más antigua. */
async function pendingIds(): Promise<{ ids: string[]; total: number }> {
  const ids = (await db.games.orderBy('playedAt').reverse().primaryKeys()) as string[]
  const ok = await reviewedIds()
  return { ids: ids.filter((id) => !ok.has(id)), total: ids.length }
}

async function runAll() {
  if (busy) return // al terminar el lote en marcha se retoma (ver `release`)
  busy = true
  try {
    await runAllNow()
  } catch (e) {
    // Fallo antes de empezar (base de datos): en pausa, para no reintentarlo sin fin.
    console.warn('[jaque] analizar todas', e)
    setAll('paused')
  } finally {
    release()
  }
}

/** Fin de un análisis: si mientras tanto se pidió «Analizar todas» (o se reanudó), empieza ahora. */
function release() {
  busy = false
  if (allStatus() === 'running') void runAll()
}

async function runAllNow() {
  void watchBattery()
  const settings = await analysisSettings()
  let { ids, total } = await pendingIds()
  abort = new AbortController()
  const { signal } = abort
  set({ running: true, mode: 'all', total, done: total - ids.length, partial: 0, error: undefined, notice: undefined })
  engine = new EnginePool(workers())
  const eng = engine
  const times: number[] = []
  try {
    const bookEpds = await loadBookEpds()
    while (allStatus() === 'running') {
      if (!ids.length) {
        // ¿Han llegado partidas nuevas mientras tanto?
        ;({ ids, total } = await pendingIds())
        set({ total, done: total - ids.length })
        if (!ids.length) {
          setAll(null)
          break
        }
      }
      const pause = batteryPause(await battery(), batterySaver())
      if (pause) {
        setAll('battery', pause)
        set({ notice: batteryPauseMessage(pause) })
        break
      }
      const g = await db.games.get(ids.shift()!)
      if (!g) continue
      set({ current: g.id, partial: 0 })
      const { review, evals, seconds } = await analyzeOne(eng, g, settings.depth, bookEpds, signal)
      await saveReview(g.id, review, evals)
      times.push(seconds)
      const recent = times.slice(-10)
      set({ done: state.done + 1, secPerGame: recent.reduce((a, x) => a + x, 0) / recent.length })
      window.dispatchEvent(new CustomEvent<string>(ANALYZED_EVENT, { detail: g.id }))
      window.dispatchEvent(new Event(REVIEWS_EVENT))
    }
  } catch (e) {
    if (!signal.aborted) {
      setAll('paused')
      set({ error: friendlyError(e, { fallback: t('El análisis se detuvo por un error. Vuelve a intentarlo.') }) })
    }
  } finally {
    releaseEngine()
    await flushStats()
    set({ running: false, mode: undefined, current: undefined, partial: 0 })
    abort = null
    window.dispatchEvent(new Event(REVIEWS_EVENT))
  }
}

/** Analiza las partidas indicadas (o las pendientes según los ajustes). */
export async function runAnalysis(ids?: string[]) {
  if (busy) return
  busy = true
  try {
    await runBatch(ids)
  } finally {
    release()
  }
}

async function runBatch(ids?: string[]) {
  const settings = await analysisSettings()
  const games = ids
    ? ((await db.games.bulkGet(ids)).filter(Boolean) as Awaited<ReturnType<typeof pendingGames>>)
    : await pendingGames(settings.limit)
  if (!games.length) return
  abort = new AbortController()
  const { signal } = abort
  set({ running: true, mode: 'batch', total: games.length, done: 0, partial: 0, error: undefined })
  engine = new EnginePool(workers())
  const eng = engine
  try {
    const bookEpds = await loadBookEpds()
    for (const g of games) {
      set({ current: g.id, partial: 0 })
      const { review, evals } = await analyzeOne(eng, g, settings.depth, bookEpds, signal)
      await saveReview(g.id, review, evals)
      set({ done: state.done + 1 })
      window.dispatchEvent(new CustomEvent<string>(ANALYZED_EVENT, { detail: g.id }))
      window.dispatchEvent(new Event(REVIEWS_EVENT))
    }
  } catch (e) {
    if (!signal.aborted) set({ error: friendlyError(e, { fallback: t('El análisis se detuvo por un error. Vuelve a intentarlo.') }) })
  } finally {
    releaseEngine()
    await flushStats()
    set({ running: false, mode: undefined, current: undefined, partial: 0 })
    abort = null
    window.dispatchEvent(new Event(REVIEWS_EVENT))
  }
}

/**
 * El resumen para los logros relee todas las partidas y análisis: con cientos de partidas, hacerlo tras cada una
 * costaba más que guardarla. Durante un lote se rehace como mucho cada `STATS_MS`, y siempre al terminar.
 */
const STATS_MS = 30_000
let statsAt = 0
let statsDirty = false
async function flushStats() {
  if (!statsDirty) return
  statsDirty = false
  statsAt = Date.now()
  await refreshGameStats().catch((e: unknown) => console.warn('[jaque] resumen de partidas', e))
}

/**
 * Guarda el análisis y deja los ejercicios de tus errores como dice él: los que siguen siendo fallo se ponen al día (solución,
 * clase y temas) sin perder su repaso, y los que ya no lo son se quitan con su tarjeta. Todo o nada, por si se cierra la app.
 * Con `old`, solo si el análisis guardado sigue siendo ese: `false` si entretanto se ha repetido.
 */
export function storeReview(g: ImportedGame, review: GameReview, now = new Date(), old?: GameReview): Promise<boolean> {
  return db.transaction('rw', db.reviews, db.mistakes, db.cards, async () => {
    if (old) {
      const cur = await db.reviews.get(g.id)
      if (cur?.version !== old.version || cur.analyzedAt !== old.analyzedAt) return false
    }
    await db.reviews.put(review)
    const before = new Map((await db.mistakes.where('gameId').equals(g.id).toArray()).map((p) => [p.id, p]))
    for (const p of mistakePuzzles(g, review, now.getTime())) {
      const had = before.get(p.id)
      before.delete(p.id)
      const next = had ? { ...p, createdAt: had.createdAt } : p
      // Sin cambios no se escribe: cada escritura se sube al sincronizar.
      if (!had || stableStringify(had) !== stableStringify(next)) await db.mistakes.put(next)
      const cardId = `mistake:${p.id}`
      if (!(await db.cards.get(cardId))) await db.cards.put(newSrsCard('mistake', cardId, p.id, now))
    }
    const gone = [...before.keys()]
    await db.mistakes.bulkDelete(gone)
    await db.cards.bulkDelete(gone.map((id) => `mistake:${id}`))
    return true
  })
}


/**
 * Pone al día con las reglas de ahora las partidas analizadas con otra versión, sin motor. Las analizadas antes de guardar
 * las evaluaciones se quedan como están: para esas hay que repetir el análisis.
 */
export async function reclassifyOutdated(): Promise<number> {
  // Leer todos los análisis pesa: solo se hace una vez por versión.
  if (localStorage.getItem(RULES_KEY) === String(REVIEW_VERSION)) return 0
  const stored = new Set((await db.gameEvals.toCollection().primaryKeys()) as string[])
  const old = stored.size ? await db.reviews.filter((r) => r.version !== REVIEW_VERSION && stored.has(r.gameId)).toArray() : []
  if (!old.length) {
    // Si la app se cerró justo al terminar, el resumen para los logros pudo quedarse con las clases de antes.
    if (stored.size) await refreshGameStats()
    localStorage.setItem(RULES_KEY, String(REVIEW_VERSION))
    return 0
  }
  const bookEpds = await loadBookEpds()
  let n = 0
  for (const r of old) {
    try {
      const [g, ev] = await Promise.all([db.games.get(r.gameId), db.gameEvals.get(r.gameId)])
      const review = g && ev && reclassify(g, ev, r, bookEpds)
      if (review && (await storeReview(g, review, new Date(), r))) n++
    } catch (e) {
      // Una partida con datos estropeados no deja sin poner al día a las demás.
      console.warn('[jaque] reclasificar', r.gameId, e)
    }
    // Deja respirar a la pantalla entre partidas.
    await new Promise((ok) => setTimeout(ok))
  }
  if (n) {
    statsDirty = true
    await flushStats()
  }
  localStorage.setItem(RULES_KEY, String(REVIEW_VERSION))
  if (n) window.dispatchEvent(new Event(REVIEWS_EVENT))
  return n
}

export async function saveReview(gameId: string, review: GameReview, evals: PositionEval[]) {
  const g = await db.games.get(gameId)
  if (!g) return
  const again = (await db.reviews.where('gameId').equals(gameId).count()) > 0
  await storeReview(g, review)
  // Sin ellas solo se pierde poder reclasificar sin motor: que falte sitio no estropea el análisis.
  await db.gameEvals.put(packEvals(gameId, evals)).catch((e: unknown) => console.warn('[jaque] evaluaciones', e))
  statsDirty = true
  if (Date.now() - statsAt > STATS_MS) await flushStats()
  // Rehacer un análisis no es volver a jugar la partida: sus desviaciones ya se contaron. Desde otra posición no hay repertorio.
  if (again || g.startFen) return
  // Desviaciones de tu repertorio → la jugada vuelve a repaso.
  try {
    const lines = await db.repertoire.toArray()
    // Las trampas, al final: si la partida se sale de todas, lo que se olvidó es la línea buena.
    lines.sort((a, b) => Number(isTrapRep(a.repId)) - Number(isTrapRep(b.repId)))
    const dev = findDeviation(sanLineToUci(new Chess().fen(), g.moves.slice(0, 30)), g.userColor, lines)
    // Jugar otra apertura no es olvidar esta: solo cuenta lo que pasa dentro de ella.
    const line = dev && lines.find((l) => l.id === dev.lineId)
    const chose = !!dev && !!line && startsOfRep(line.repId ?? '').some((start) => isOpeningChoice(uciLineToSan(new Chess().fen(), line.uci), dev.ply, start))
    // Poner una trampa de una guía tampoco es olvidarla; y no poner la que tienes aprendida, menos.
    // Las guías pesan: se abren aquí, no al arrancar la app.
    const bait = dev && !chose ? await import('../../content/baits').then((m) => m.findBait(g.userColor, g.moves.slice(0, dev.ply), g.moves[dev.ply])).catch(() => null) : null
    const trap = !!dev && !chose && (bait !== null || (isTrapRep(line?.repId) && !(await db.cards.get(openingCardId(dev.lineId, dev.ply - 2)))))
    if (dev && !chose && !trap) await gradeCard('opening', openingCardId(dev.lineId, dev.ply), dev.lineId, Rating.Again)
  } catch {
    /* partida con jugadas raras: se ignora */
  }
  // Lo que te jugó el rival y no tienes (NEW-009).
  await recordReplies([g]).catch(() => {})
}
