import { useEffect, useState } from 'react'
import { readGameStats, type GameStats } from '../../lib/gameStatsCache'
import { newlyUnlocked, seasonAchievement, type Achievement, type GamiStats } from '../../lib/achievements'
import { db, getProfile, getSetting, setSetting, type LessonProgress, type Profile, type PuzzleAttempt, type RepertoireLine, type UnlockedAchievement } from '../../lib/db'
import { studyFeats } from '../../lib/studyFeats'
import type { PathSave } from '../../lib/lessonPath'
import type { SrsCard } from '../../lib/srs'
import type { Tournament } from '../../lib/tournament'
import { loadTournaments } from '../tournament/store'
import { bestScores, type RunMode, type RunRecord, type RunState } from '../../lib/rush'
import { computeStreak, repairedDays, type StreakState } from '../../lib/streak'
import { backfillEvents, dayKey, DEFAULT_GOAL, makeXpEvent, paidToday, XP, xpSummary, type XpEvent, type XpSource, type XpSummary } from '../../lib/xp'
import { SYNCED_EVENT } from '../account/syncStore'
import { bonusFreezeDays } from '../../lib/session'
import { levelFor, levelsGained, type LevelInfo } from '../../lib/playerLevel'
import { emptyCollection, newlyEarned, reviveCollection, type CollectionSave, type CollectStats, type Item } from '../../lib/collection'

/** Diversión F7: ajuste sincronizado con la vitrina (desbloqueados y equipado). */
export const COLLECTION_KEY = 'collection'

/** Se emite al ganar XP (detalle: `XpAward`). */
export const XP_EVENT = 'jaque:xp'

export interface XpAward {
  amount: number
  source: XpSource
  goalReached: boolean
  /** Primera actividad del día: nueva longitud de la racha. */
  streak?: number
  achievements: Achievement[]
  /** Los logros llegan de golpe por el historial (`unlockNew`): un solo aviso para todos. */
  bulk?: boolean
  /** Diversión F7: niveles de jugador subidos con este premio (vacío si ninguno). */
  levels?: number[]
  /** Diversión F7: desbloqueables recién ganados. */
  items?: Item[]
  /** Estado tras el premio, para no volver a leerlo (no está si el aviso viene de otro sitio). */
  data?: GamiData
}

export interface GamiData {
  events: XpEvent[]
  xp: XpSummary
  streak: StreakState
  goal: number
  best: Record<RunMode, number>
  runs: RunRecord[]
  unlocked: Map<string, number>
  stats: GamiStats
  dailyDone: boolean
  today: string
  /** Diversión F7: nivel de jugador, vitrina y lo que piden los desbloqueables. */
  level: LevelInfo
  collection: CollectionSave
  collect: CollectStats
}

export async function getGoal(): Promise<number> {
  return getSetting<number>('dailyGoal', DEFAULT_GOAL)
}

export async function setGoal(xp: number) {
  await setSetting('dailyGoal', xp)
  window.dispatchEvent(new CustomEvent(XP_EVENT))
}

let backfill: Promise<void> | null = null

/** Una vez por dispositivo: XP de la actividad anterior a la Fase 6 (ids fijos, no se duplica al sincronizar). */
function ensureBackfill(): Promise<void> {
  backfill ??= (async () => {
    if (await db.syncMeta.get('xpBackfill')) return
    const [attempts, lessons] = await Promise.all([db.puzzleAttempts.toArray(), db.lessons.toArray()])
    const ev = backfillEvents(attempts, lessons)
    await db.transaction('rw', db.xp, db.syncMeta, async () => {
      const have = new Set((await db.xp.toArray()).map((e) => e.ref && `${e.source}:${e.ref}`))
      // Lo ya registrado con XP (p. ej. una lección completada tras la Fase 6) no se duplica.
      await db.xp.bulkPut(ev.filter((e) => e.source !== 'lesson' || !have.has(`lesson:${e.ref}`)))
      await db.syncMeta.put({ id: 'xpBackfill', value: new Date().toISOString() })
    })
  })()
  return backfill
}

/** Lo que se lee de la base de datos para la gamificación (todo lo demás se deriva). */
interface GamiRaw {
  events: XpEvent[]
  runs: RunRecord[]
  ach: UnlockedAchievement[]
  goal: number
  profile: Profile
  attempts: PuzzleAttempt[]
  lessons: LessonProgress[]
  cards: SrsCard[]
  repertoire: RepertoireLine[]
  path: PathSave | null
  masters: Record<string, number>
  cups: Tournament[]
  games: GameStats
  /** null = aún no se había creado la vitrina en este dispositivo. */
  collection: CollectionSave | null
}

async function readRaw(): Promise<GamiRaw> {
  await ensureBackfill()
  const [events, runs, ach, goal, profile, attempts, lessons, games, col, cards, repertoire, path, masters, cups] = await Promise.all([
    db.xp.toArray(),
    db.runs.toArray(),
    db.achievements.toArray(),
    getGoal(),
    getProfile(),
    db.puzzleAttempts.toArray(),
    db.lessons.toArray(),
    // Resumen guardado: recorrer partidas y análisis en cada XP era lo más caro (ver gameStatsCache.ts).
    readGameStats(),
    db.settings.get(COLLECTION_KEY),
    db.cards.toArray(),
    db.repertoire.toArray(),
    getSetting<PathSave | null>('path', null),
    getSetting<Record<string, number>>('masters:best', {}),
    loadTournaments(),
  ])
  return { events, runs, ach, goal, profile, attempts, lessons, cards, repertoire, path, masters, cups, games, collection: col ? reviveCollection(col.value) : null }
}

function derive(raw: GamiRaw, now: Date): GamiData {
  const { events, runs, ach, goal, profile, attempts, lessons, games, collection } = raw
  const today = dayKey(now)
  const xp = xpSummary(events, goal, today)
  const streak = computeStreak(
    events.map((e) => e.day),
    today,
    bonusFreezeDays(events),
    repairedDays(events),
  )
  const best = bestScores(runs)
  const count = (s: XpSource) => events.filter((e) => e.source === s).length
  const dailySolved = events.filter((e) => e.source === 'daily' && e.amount >= XP.daily)
  const stats: GamiStats = {
    totalXp: xp.total,
    longestStreak: streak.longest,
    puzzlesSolved: attempts.filter((a) => a.solved).length + dailySolved.length + runs.reduce((n, r) => n + r.score, 0),
    lessonsCompleted: lessons.filter((l) => !!l.completedAt).length,
    dailyPuzzles: new Set(dailySolved.map((e) => e.day)).size,
    goalDays: xp.goalDays,
    openingLines: count('opening'),
    mistakesFixed: events.filter((e) => e.source === 'mistake' && e.ref?.endsWith(':ok')).length,
    bestRush: Math.max(best.rush3, best.rush5),
    bestSurvival: best.survival,
    bestStreakRun: best.streak,
    puzzleRating: profile.puzzle.rd < 110 ? Math.round(profile.puzzle.rating) : 0,
    freezesUsed: streak.frozenDays.length,
    ...games,
    ...studyFeats({ ...raw, achievements: ach, today }),
  }
  const level = levelFor(xp.total)
  const collect: CollectStats = {
    level: level.level,
    lessonsCompleted: stats.lessonsCompleted,
    longestStreak: stats.longestStreak,
    puzzlesSolved: stats.puzzlesSolved,
    goalDays: stats.goalDays,
    achievements: ach.length,
    freezesUsed: stats.freezesUsed,
    openingLines: stats.openingLines,
  }
  return {
    level,
    collection: collection ?? emptyCollection(),
    collect,
    events,
    xp,
    streak,
    goal,
    best,
    runs: [...runs].sort((a, b) => b.at - a.at),
    unlocked: new Map(ach.map((a) => [a.id, a.at])),
    stats,
    dailyDone: events.some((e) => e.source === 'daily' && e.day === today),
    today,
  }
}

export async function loadGami(now = new Date()): Promise<GamiData> {
  return derive(await readRaw(), now)
}

/**
 * Cola: `award` y `announceAchievements` se ejecutan de uno en uno. Si no, dos premios seguidos (p. ej. dos
 * puzzles rápidos en un Reto) leían el mismo estado «antes» y avisaban dos veces del objetivo o de la racha.
 */
let chain: Promise<unknown> = Promise.resolve()
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn)
  chain = run.catch(() => undefined)
  return run
}

/** Espera a que terminen los premios en cola (Diversión F5: la pantalla de fin lee el estado ya con ellos). */
export const settled = () => serial(async () => {})

/** En `syncMeta`: qué tanda de logros conoce este dispositivo. Súbela al añadir logros que se puedan tener ya cumplidos. */
const SET_KEY = 'achievementSet'
export const ACHIEVEMENT_SET = '2'
/** Jugando no se consiguen más de estos a la vez: si pasa, es historial que llega de golpe (importar, sincronizar…). */
const BULK_FROM = 4

/**
 * Guarda los logros y desbloqueables recién conseguidos y devuelve el estado ya con ellos.
 * La primera vez que se crea la vitrina en un dispositivo, lo ya cumplido se guarda sin anunciarlo (si no, quien
 * ya llevaba tiempo jugando recibía una ristra de avisos); se ve como «Nuevo» en la vitrina.
 */
async function unlockNew(raw: GamiRaw, now: Date): Promise<{ data: GamiData; fresh: Achievement[]; items: Item[]; bulk: boolean }> {
  let data = derive(raw, now)
  const fresh = newlyUnlocked(data.stats, data.unlocked.keys())
  // Primera vez con una tanda nueva de logros: los que el historial ya cumple se conceden juntos, con un solo aviso.
  const seeded = (await db.syncMeta.get(SET_KEY))?.value === ACHIEVEMENT_SET
  const bulk = fresh.length > 0 && (!seeded || fresh.length >= BULK_FROM)
  if (fresh.length) {
    const at = Date.now()
    const rows = fresh.map((a): UnlockedAchievement => ({ id: a.id, at, ...(bulk ? { bulk: true } : {}) }))
    await db.achievements.bulkPut(rows)
    raw = { ...raw, ach: [...raw.ach, ...rows] }
    data = derive(raw, now)
  }
  // Después de guardarlos: si algo falla antes, se repite sin avalancha la próxima vez.
  if (!seeded) await db.syncMeta.put({ id: SET_KEY, value: ACHIEVEMENT_SET })
  const first = !raw.collection
  const items = newlyEarned(data.collection, data.collect)
  if (items.length || first) {
    const at = Date.now()
    // Se relee dentro de la escritura: la sincronización puede haber traído otra versión entretanto.
    const saved = await db.transaction('rw', db.settings, async () => {
      const cur = await db.settings.get(COLLECTION_KEY)
      const col = cur ? reviveCollection(cur.value) : emptyCollection()
      for (const i of items) if (!(i.id in col.unlocked)) col.unlocked[i.id] = at
      await db.settings.put({ key: COLLECTION_KEY, value: col, updatedAt: at })
      return col
    })
    raw = { ...raw, collection: saved }
    data = derive(raw, now)
  }
  // En una tanda, los premios de la vitrina van en el mismo aviso (allí salen como nuevos); los de nivel, con su celebración.
  return { data, fresh, items: first ? [] : bulk ? items.filter((i) => i.need?.stat === 'level') : items, bulk }
}

/**
 * Diversión F7: crea la vitrina de este dispositivo al arrancar (con lo ya conseguido, sin avisos), para que el
 * primer premio no la cree y se trague en silencio lo que desbloquea. También concede, con un solo aviso, los logros
 * nuevos que el historial ya cumple (`ACHIEVEMENT_SET`).
 */
export async function initCollection(): Promise<void> {
  const [col, set] = await Promise.all([db.settings.get(COLLECTION_KEY), db.syncMeta.get(SET_KEY)])
  if (!col || set?.value !== ACHIEVEMENT_SET) await announceAchievements()
}

/** Comprueba logros sin dar XP (p. ej. tras analizar partidas) y avisa si hay alguno nuevo. */
export function announceAchievements(): Promise<void> {
  return serial(async () => {
    const { data, fresh, items, bulk } = await unlockNew(await readRaw(), new Date())
    if (!fresh.length && !items.length) return
    const detail: XpAward = { amount: 0, source: 'review', goalReached: false, achievements: fresh, items, bulk, data }
    window.dispatchEvent(new CustomEvent(XP_EVENT, { detail }))
  })
}

/**
 * NEW-013: guarda la medalla de temporada de un reto semanal (una vez) y la anuncia como un logro: aviso con la
 * medalla y vibración (`Toasts`). Devuelve false si ya estaba.
 */
export function awardSeason(id: string): Promise<boolean> {
  return serial(async () => {
    const a = seasonAchievement(id)
    if (!a || (await db.achievements.get(id))) return false
    await db.achievements.put({ id, at: Date.now() })
    const data = derive(await readRaw(), new Date())
    const detail: XpAward = { amount: 0, source: 'review', goalReached: false, achievements: [a], data }
    window.dispatchEvent(new CustomEvent(XP_EVENT, { detail }))
    return true
  })
}

/**
 * Da XP por una actividad, comprueba logros y avisa a la interfaz y a los recordatorios.
 * Una sola lectura por premio: el estado nuevo va en el aviso y los suscriptores no vuelven a leer.
 */
export function award(source: XpSource, amount: number, ref?: string, opts?: { oncePerDay?: boolean }): Promise<XpAward> {
  return serial(async () => {
    const now = new Date()
    const raw = await readRaw()
    // Diversión F9: con `oncePerDay`, la misma fuente + ref solo da XP una vez al día.
    if (opts?.oncePerDay && ref && paidToday(raw.events, dayKey(now), source, ref)) amount = 0
    const before = derive(raw, now)
    let events = raw.events
    if (amount > 0) {
      const ev = makeXpEvent(source, amount, ref, now)
      await db.xp.put(ev)
      events = [...events, ev]
    }
    const { data, fresh, items, bulk } = await unlockNew({ ...raw, events }, now)
    const goalReached = !before.xp.goalMet && before.xp.today + amount >= before.goal
    const streak = amount > 0 && !before.streak.activeToday ? data.streak.current : undefined
    const levels = levelsGained(before.xp.total, data.xp.total)
    const detail: XpAward = { amount, source, goalReached, streak, achievements: fresh, levels, items, bulk, data }
    window.dispatchEvent(new CustomEvent(XP_EVENT, { detail }))
    return detail
  })
}

export function newRunId(now = Date.now()) {
  return `${now}:${Math.floor(Math.random() * 36 ** 6).toString(36)}`
}

export async function saveRun(s: RunState, xp: number): Promise<RunRecord> {
  const now = s.endedAt ?? Date.now()
  const rec: RunRecord = { id: newRunId(now), mode: s.mode, score: s.score, mistakes: s.mistakes, at: now, durationMs: now - s.startedAt }
  await db.runs.put(rec)
  await award(s.mode === 'streak' ? 'streak' : 'rush', xp, s.mode)
  return rec
}

export interface GamiState {
  data: GamiData | null
  /** No se pudieron leer los datos (IndexedDB bloqueada, llena…). */
  error: boolean
  retry: () => void
}

/** Datos de gamificación que se recargan al ganar XP o sincronizar, con el error de carga. */
export function useGamiState(): GamiState {
  const [data, setData] = useState<GamiData | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let alive = true
    let day = ''
    const load = () =>
      loadGami().then(
        (d) => {
          day = d.today
          if (alive) {
            setData(d)
            setError(false)
          }
        },
        (e) => {
          console.error('[jaque] No se pudo cargar el progreso', e)
          if (alive) setError(true)
        },
      )
    const onXp = (e: Event) => {
      const d = (e as CustomEvent<XpAward | undefined>).detail?.data
      if (!d) return load()
      day = d.today
      setData(d)
      setError(false)
    }
    load()
    window.addEventListener(XP_EVENT, onXp)
    window.addEventListener(SYNCED_EVENT, load)
    // Cambio de día con la app abierta.
    const t = setInterval(() => {
      if (dayKey() !== day) load()
    }, 60_000)
    return () => {
      alive = false
      clearInterval(t)
      window.removeEventListener(XP_EVENT, onXp)
      window.removeEventListener(SYNCED_EVENT, load)
    }
  }, [attempt])
  return { data, error, retry: () => setAttempt((a) => a + 1) }
}

/** Datos de gamificación (null mientras cargan). */
export function useGami(): GamiData | null {
  return useGamiState().data
}
