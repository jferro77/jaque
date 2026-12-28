import type { PuzzleAttempt, LessonProgress, RepertoireLine } from './db.ts'
import type { PathSave } from './lessonPath.ts'
import { openingCardId } from './openings.ts'
import type { SrsCard } from './srs.ts'
import { daysBetween, type Tournament } from './tournament.ts'
import { XP, type XpEvent } from './xp.ts'

/** Hazañas de estudio para los logros (lógica pura): salen de lo que ya se guarda, sin apuntar nada nuevo. */

export interface StudyFeats {
  /** Puzzles distintos de `HARD_PUZZLE` puntos o más resueltos a la primera. */
  hardPuzzles: number
  /** Más puzzles de tu nivel seguidos sin fallar. */
  bestPuzzleRun: number
  /** Temas tácticos con `TOOL_SOLVED` puzzles resueltos o más. */
  tacticTools: number
  /** Tácticas a ciegas acertadas imaginando 5 jugadas (profundidad 3). */
  deepBlind: number
  /** Finales del curso ganados (o salvados) al entrenador a la primera: todos y los del nivel 3. */
  finalsWon: number
  hardFinalsWon: number
  /** Lecciones y jefes de unidad con 3 estrellas. */
  perfectLessons: number
  perfectBosses: number
  /** Suma de tus récords en «Adivina la jugada». */
  mastersPoints: number
  /** Tarjetas de repaso que ya recordarás más de `SOLID_DAYS` días. */
  solidCards: number
  /** Errores de tus partidas que ya recordarás más de `FIXED_DAYS` días. */
  solidMistakes: number
  /** Líneas de tu repertorio con todas tus jugadas firmes (`FIXED_DAYS` días). */
  solidLines: number
  prepDays: number
  /** Torneos a los que llegaste bien preparado (`preparedFor`). */
  cupsPrepared: number
  /** Retos semanales completados. */
  weeklies: number
  /** Días con actividad, aunque no sean seguidos. */
  activeDays: number
  /** Días en que tocaste `VARIED_AREAS` áreas distintas. */
  variedDays: number
}

export interface StudyInput {
  events: XpEvent[]
  attempts: PuzzleAttempt[]
  lessons: LessonProgress[]
  cards: Pick<SrsCard, 'id' | 'kind' | 'card'>[]
  repertoire: Pick<RepertoireLine, 'id' | 'color' | 'uci' | 'repId'>[]
  path: PathSave | null
  masters: Record<string, number>
  cups: Tournament[]
  achievements: { id: string }[]
  today: string
}

/** Sin nada hecho. */
export const NO_STUDY: StudyInput = { events: [], attempts: [], lessons: [], cards: [], repertoire: [], path: null, masters: {}, cups: [], achievements: [], today: '2026-01-01' }

export const HARD_PUZZLE = 1800
/** Un puzzle hasta 200 puntos por debajo de tu rating aún es de tu nivel. */
const EASY_BELOW = 200
export const TOOL_SOLVED = 5
export const SOLID_DAYS = 60
export const FIXED_DAYS = 30
export const VARIED_AREAS = 5
export const PREP_MIN_DAYS = 7
const PREP_MIN_SHARE = 0.7

/** Los temas tácticos del grupo «Tácticas» (un mismo motivo, un solo tema). */
export const TOOLS = [
  'fork', 'pin', 'skewer', 'hangingPiece', 'discoveredAttack', 'discoveredCheck', 'doubleCheck', 'sacrifice', 'deflection',
  'attraction', 'trappedPiece', 'intermezzo', 'clearance', 'interference', 'xRayAttack', 'capturingDefender',
]

/** Área de estudio de cada actividad (premios, misiones y demás no son una actividad). */
const AREA: Partial<Record<XpEvent['source'], string>> = {
  puzzle: 'puzzles',
  daily: 'puzzles',
  rush: 'puzzles',
  streak: 'puzzles',
  lesson: 'lessons',
  opening: 'openings',
  review: 'review',
  mistake: 'mistakes',
  practice: 'practice',
  boss: 'practice',
  vision: 'vision',
  blind: 'vision',
  masters: 'masters',
}

/** ¿Llegaste preparado? El torneo ya llegó, con una semana de preparación hecha y al menos el 70 % de los días. */
export function preparedFor(c: Tournament, today: string): boolean {
  const total = Math.max(1, daysBetween(c.created, c.date) + 1)
  return c.date <= today && c.done.length >= PREP_MIN_DAYS && c.done.length / total >= PREP_MIN_SHARE
}

function puzzleRun(attempts: PuzzleAttempt[]): number {
  let best = 0
  let run = 0
  const seen = new Set<string>()
  for (const a of [...attempts].sort((x, y) => x.at - y.at)) {
    if (!a.solved) run = 0
    // Repetir el mismo puzzle o uno muy fácil ni suma ni corta.
    else if (!seen.has(a.puzzleId) && a.puzzleRating >= a.ratingAfter - EASY_BELOW) best = Math.max(best, ++run)
    seen.add(a.puzzleId)
  }
  return best
}

export function studyFeats(x: StudyInput): StudyFeats {
  const solved = new Map<string, PuzzleAttempt>()
  for (const a of x.attempts) if (a.solved) solved.set(a.puzzleId, a)
  const tools = new Map<string, number>()
  for (const a of solved.values()) for (const th of a.themes ?? []) tools.set(th, (tools.get(th) ?? 0) + 1)

  const finals = new Set(x.events.flatMap((e) => (e.source === 'practice' && e.amount >= XP.practice && /^lesson:N\d-FIN-/.test(e.ref ?? '') ? [e.ref!] : [])))

  const stability = new Map(x.cards.map((c) => [c.id, c.card.stability]))
  const days = new Map<string, Set<string>>()
  for (const e of x.events) {
    const area = AREA[e.source]
    if (!area || e.amount <= 0) continue
    const s = days.get(e.day) ?? new Set()
    days.set(e.day, s.add(area))
  }

  return {
    hardPuzzles: [...solved.values()].filter((a) => a.puzzleRating >= HARD_PUZZLE).length,
    bestPuzzleRun: puzzleRun(x.attempts),
    tacticTools: TOOLS.filter((th) => (tools.get(th) ?? 0) >= TOOL_SOLVED).length,
    deepBlind: x.events.filter((e) => e.source === 'blind' && e.ref === 'far:3').length,
    finalsWon: finals.size,
    hardFinalsWon: [...finals].filter((r) => r.startsWith('lesson:N3-')).length,
    perfectLessons: x.lessons.filter((l) => l.completedAt && l.stars === 3).length,
    perfectBosses: Object.values(x.path?.bosses ?? {}).filter((s) => s >= 3).length,
    mastersPoints: Object.values(x.masters).reduce((a, n) => a + n, 0),
    solidCards: x.cards.filter((c) => c.card.stability >= SOLID_DAYS).length,
    solidMistakes: x.cards.filter((c) => c.kind === 'mistake' && c.card.stability >= FIXED_DAYS).length,
    // En las líneas de una guía, las jugadas comunes solo se repasan en la principal: cuentan las que tienen tarjeta.
    solidLines: x.repertoire.filter((l) => {
      const mine = l.uci.map((_, i) => i).filter((i) => (i % 2 === 0) === (l.color === 'white') && (!l.repId?.startsWith('g:') || stability.has(openingCardId(l.id, i))))
      return mine.length > 0 && mine.every((i) => (stability.get(openingCardId(l.id, i)) ?? 0) >= FIXED_DAYS)
    }).length,
    prepDays: new Set(x.cups.flatMap((c) => c.done)).size,
    cupsPrepared: x.cups.filter((c) => preparedFor(c, x.today)).length,
    weeklies: x.achievements.filter((a) => a.id.startsWith('season:')).length,
    activeDays: days.size,
    variedDays: [...days.values()].filter((s) => s.size >= VARIED_AREAS).length,
  }
}
