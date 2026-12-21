import { db, dueCards, getSetting, setSetting } from '../../lib/db'
import {
  addSessionMarks,
  dailyProgress,
  emptyMarks,
  pendingRewards,
  pickDailyMissions,
  type DailyMission,
  type DailyMissionDef,
  type DailyMissionKind,
  type DayMarks,
} from '../../lib/missions'
import { chestRef, comboBonus, comboRef, isSessionChest, sessionAccuracy, sessionChest, sessionStars, type ChestLoot, type SessionResult } from '../../lib/session'
import { dayKey } from '../../lib/xp'
import { rescueBonus, rescueRef } from '../../lib/memory'
import { LESSONS } from '../../content/lessons'
import { PRACTICES } from '../lessons/practices'
import { award, loadGami, settled, type GamiData } from './store'

/*
 * Diversión F5 · Cierre de sesión y misiones diarias (con IndexedDB). La lógica está en `lib/session.ts` y
 * `lib/missions.ts`; aquí se guarda y se da el XP (siempre con `award`, así el plan, la racha y los avisos se enteran).
 */

/** Misiones elegidas hoy (se guardan al elegirlas: no cambian aunque cambie lo pendiente). Se sincroniza. */
export const MISSIONS_KEY = 'dailyMissions'
/** Mejor combo y sesiones perfectas de hoy. Se sincroniza (fusión: máximo del día). */
export const MARKS_KEY = 'dayMarks'

interface SavedMissions {
  day: string
  defs: DailyMissionDef[]
  at: number
}

async function missionDefs(day: string): Promise<DailyMissionDef[]> {
  const saved = await getSetting<SavedMissions | null>(MISSIONS_KEY, null)
  if (saved?.day === day && Array.isArray(saved.defs)) return saved.defs
  const [dp, dl, dop, lessons, practiceCards] = await Promise.all([
    dueCards('puzzle'),
    dueCards('lesson'),
    dueCards('opening'),
    db.lessons.toArray(),
    db.cards.bulkGet(PRACTICES.map((p) => p.id)),
  ])
  const done = new Set(lessons.filter((l) => l.completedAt).map((l) => l.lessonId))
  const defs = pickDailyMissions(day, {
    reviewDue: dp.length + dl.length,
    openingDue: dop.length,
    lessonsLeft: LESSONS.some((l) => !done.has(l.id)),
    practices: practiceCards.some((c) => !c),
  })
  await setSetting(MISSIONS_KEY, { day, defs, at: Date.now() } satisfies SavedMissions)
  return defs
}

async function marksToday(day: string): Promise<DayMarks> {
  const m = await getSetting<DayMarks | null>(MARKS_KEY, null)
  return m?.day === day ? m : emptyMarks(day)
}

export interface MissionsView {
  day: string
  missions: DailyMission[]
}

let chain: Promise<unknown> = Promise.resolve()
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn)
  chain = run.catch(() => undefined)
  return run
}

/**
 * Misiones de hoy con su progreso; da el XP de las cumplidas que aún no lo dieron (y el extra de las tres).
 * Devuelve también qué misiones se acaban de cobrar (para celebrarlas en la pantalla de fin).
 */
export function syncMissions(g?: GamiData): Promise<MissionsView & { claimedNow: (DailyMissionKind | 'all')[] }> {
  return serial(async () => {
    const gami = g ?? (await loadGami())
    const day = gami.today
    const [defs, marks] = await Promise.all([missionDefs(day), marksToday(day)])
    const read = (data: GamiData) => {
      const events = data.events.filter((e) => e.day === day)
      return { events, ms: dailyProgress(day, defs, { events, marks, xpToday: data.xp.today, goal: data.goal }) }
    }
    let { events, ms } = read(gami)
    const claimedNow: (DailyMissionKind | 'all')[] = []
    for (const r of pendingRewards(day, ms, events)) {
      const a = await award('mission', r.xp, r.ref)
      claimedNow.push(r.kind)
      if (a.data) ({ events, ms } = read(a.data))
    }
    // Lo recién cobrado ya consta como cobrado aunque el último premio no trajera el estado.
    ms = ms.map((m) => (claimedNow.includes(m.kind) ? { ...m, claimed: true } : m))
    return { day, missions: ms, claimedNow }
  })
}

/** Lo que muestra la pantalla de fin. */
export interface SessionOutcome {
  result: SessionResult
  stars: 0 | 1 | 2 | 3
  accuracy: number
  /** XP extra por el mejor combo (ya dado). */
  comboXp: number
  /** Diversión F6: XP del bonus de rescate (ya dado). */
  rescueXp: number
  /** Cofre ganado (se da al abrirlo, con `openSessionChest`). */
  chest: ChestLoot | null
  /** XP de hoy antes de esta sesión y después de lo ya dado (sin el cofre). */
  todayBefore: number
  todayAfter: number
  goal: number
  streak: number
  /** Primera actividad del día en esta sesión: la racha acaba de sumar. */
  streakUp: boolean
  freezes: number
  missions: DailyMission[]
  /** Misiones cumplidas en esta sesión (y `all` si se completaron las tres). */
  missionsNow: (DailyMissionKind | 'all')[]
}

/**
 * Cierra una sesión: bonificación de combo, marcas del día (combo y 3 estrellas), misiones y cofre (si toca).
 * El XP de cada ejercicio ya se dio al jugarlo (`result.xp`).
 */
export async function finishSession(result: SessionResult): Promise<SessionOutcome> {
  // Los premios de los últimos ejercicios (p. ej. el XP de la lección, que se da en el mismo render) van primero.
  await new Promise((r) => setTimeout(r, 0))
  await settled()
  // Sin ejercicios no hay estrellas (salvo una lección solo de teoría): terminar un reto vacío no cumple misiones.
  const stars = result.total === 0 && result.kind !== 'lesson' ? 0 : sessionStars(result)
  const day = dayKey()
  const marks = addSessionMarks(await getSetting<DayMarks | null>(MARKS_KEY, null), day, { bestCombo: result.bestCombo, stars, total: result.total, id: result.id })
  await setSetting(MARKS_KEY, marks)
  const comboXp = comboBonus(result.bestCombo)
  let g = await loadGami()
  // Una vez por sesión (si la pantalla se vuelve a montar, no se cobra dos veces).
  if (comboXp > 0 && !g.events.some((e) => e.source === 'combo' && e.ref === comboRef(result.id))) {
    const a = await award('combo', comboXp, comboRef(result.id))
    g = a.data ?? (await loadGami())
  }
  // Diversión F6: bonus de rescate (también una vez por sesión).
  const rescueXp = rescueBonus(result.rescues ?? 0)
  if (rescueXp > 0 && !g.events.some((e) => e.source === 'rescue' && e.ref === rescueRef(result.id))) {
    const a = await award('rescue', rescueXp, rescueRef(result.id))
    g = a.data ?? (await loadGami())
  }
  const { missions, claimedNow } = await syncMissions(g)
  g = await loadGami()
  const todayEvents = g.events.filter((e) => e.day === g.today)
  const chest = sessionChest({
    stars,
    total: result.total,
    chestsToday: todayEvents.filter(isSessionChest).length,
    freezes: g.streak.freezes,
    streak: g.streak.current,
    seed: result.id,
  })
  const sessionXp = result.xp + comboXp + rescueXp
  const missionXp = todayEvents.filter((e) => e.source === 'mission' && claimedNow.some((k) => e.ref?.endsWith(`:${k}`))).reduce((s, e) => s + e.amount, 0)
  const todayAfter = g.xp.today
  const todayBefore = Math.max(0, todayAfter - sessionXp - missionXp)
  // La racha sube con la primera actividad del día: si antes de la sesión no había XP hoy, esta la encendió.
  const streakUp = todayBefore === 0 && todayAfter > 0
  return {
    result,
    stars,
    accuracy: sessionAccuracy(result),
    comboXp,
    rescueXp,
    chest,
    todayBefore,
    todayAfter,
    goal: g.goal,
    streak: g.streak.current,
    streakUp,
    freezes: g.streak.freezes,
    missions,
    missionsNow: claimedNow,
  }
}

/** Abre el cofre de la sesión: da su XP (y el congelador, que la racha lee del evento). Una vez por sesión. */
export async function openSessionChest(sessionId: string, loot: ChestLoot) {
  const ref = chestRef(sessionId, loot)
  if (await db.xp.filter((e) => e.source === 'chest' && e.ref === ref).count()) return null
  return award('chest', loot.xp, ref)
}
