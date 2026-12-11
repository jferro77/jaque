import { useEffect, useState } from 'react'
import { gameStats } from '../../lib/highlights'
import { newlyUnlocked, type Achievement, type GamiStats } from '../../lib/achievements'
import { db, getProfile, getSetting, setSetting } from '../../lib/db'
import { bestScores, type RunMode, type RunRecord, type RunState } from '../../lib/rush'
import { computeStreak, type StreakState } from '../../lib/streak'
import { backfillEvents, dayKey, DEFAULT_GOAL, makeXpEvent, XP, xpSummary, type XpEvent, type XpSource, type XpSummary } from '../../lib/xp'
import { SYNCED_EVENT } from '../account/syncStore'

/** Se emite al ganar XP (detalle: `XpAward`). */
export const XP_EVENT = 'jaque:xp'

export interface XpAward {
  amount: number
  source: XpSource
  goalReached: boolean
  /** Primera actividad del día: nueva longitud de la racha. */
  streak?: number
  achievements: Achievement[]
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

export async function loadGami(now = new Date()): Promise<GamiData> {
  await ensureBackfill()
  const today = dayKey(now)
  const [events, runs, ach, goal, profile, solved, lessons, games, reviews] = await Promise.all([
    db.xp.toArray(),
    db.runs.toArray(),
    db.achievements.toArray(),
    getGoal(),
    getProfile(),
    db.puzzleAttempts.filter((a) => a.solved).count(),
    db.lessons.filter((l) => !!l.completedAt).count(),
    db.games.toArray(),
    db.reviews.toArray(),
  ])
  const reviewById = new Map(reviews.map((r) => [r.gameId, r]))
  const xp = xpSummary(events, goal, today)
  const streak = computeStreak(
    events.map((e) => e.day),
    today,
  )
  const best = bestScores(runs)
  const count = (s: XpSource) => events.filter((e) => e.source === s).length
  const dailySolved = events.filter((e) => e.source === 'daily' && e.amount >= XP.daily)
  const stats: GamiStats = {
    totalXp: xp.total,
    longestStreak: streak.longest,
    puzzlesSolved: solved + dailySolved.length + runs.reduce((n, r) => n + r.score, 0),
    lessonsCompleted: lessons,
    dailyPuzzles: new Set(dailySolved.map((e) => e.day)).size,
    goalDays: xp.goalDays,
    openingLines: count('opening'),
    mistakesFixed: events.filter((e) => e.source === 'mistake' && e.ref?.endsWith(':ok')).length,
    bestRush: Math.max(best.rush3, best.rush5),
    bestSurvival: best.survival,
    bestStreakRun: best.streak,
    puzzleRating: profile.puzzle.rd < 110 ? Math.round(profile.puzzle.rating) : 0,
    freezesUsed: streak.frozenDays.length,
    ...gameStats(games.map((game) => ({ game, review: reviewById.get(game.id) }))),
  }
  return {
    events,
    xp,
    streak,
    goal,
    best,
    runs: runs.sort((a, b) => b.at - a.at),
    unlocked: new Map(ach.map((a) => [a.id, a.at])),
    stats,
    dailyDone: events.some((e) => e.source === 'daily' && e.day === today),
    today,
  }
}

/** Guarda los logros recién conseguidos. */
async function checkAchievements(): Promise<Achievement[]> {
  const g = await loadGami()
  const fresh = newlyUnlocked(g.stats, g.unlocked.keys())
  const at = Date.now()
  if (fresh.length) await db.achievements.bulkPut(fresh.map((a) => ({ id: a.id, at })))
  return fresh
}

/** Comprueba logros sin dar XP (p. ej. tras analizar partidas) y avisa si hay alguno nuevo. */
export async function announceAchievements() {
  const achievements = await checkAchievements()
  if (!achievements.length) return
  const detail: XpAward = { amount: 0, source: 'review', goalReached: false, achievements }
  window.dispatchEvent(new CustomEvent(XP_EVENT, { detail }))
}

/** Da XP por una actividad, comprueba logros y avisa a la interfaz y a los recordatorios. */
export async function award(source: XpSource, amount: number, ref?: string): Promise<XpAward> {
  const before = await loadGami()
  if (amount > 0) await db.xp.put(makeXpEvent(source, amount, ref))
  const achievements = await checkAchievements()
  const goalReached = !before.xp.goalMet && before.xp.today + amount >= before.goal
  const streak = amount > 0 && !before.streak.activeToday ? before.streak.current + 1 : undefined
  const detail: XpAward = { amount, source, goalReached, streak, achievements }
  window.dispatchEvent(new CustomEvent(XP_EVENT, { detail }))
  return detail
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

/** Datos de gamificación que se recargan al ganar XP o sincronizar. */
export function useGami(): GamiData | null {
  const [data, setData] = useState<GamiData | null>(null)
  useEffect(() => {
    let alive = true
    let day = ''
    const load = () =>
      loadGami().then((d) => {
        day = d.today
        if (alive) setData(d)
      })
    load()
    window.addEventListener(XP_EVENT, load)
    window.addEventListener(SYNCED_EVENT, load)
    // Cambio de día con la app abierta.
    const t = setInterval(() => {
      if (dayKey() !== day) load()
    }, 60_000)
    return () => {
      alive = false
      clearInterval(t)
      window.removeEventListener(XP_EVENT, load)
      window.removeEventListener(SYNCED_EVENT, load)
    }
  }, [])
  return data
}
