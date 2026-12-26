import { Chess, SQUARES } from './chessjs.ts'
import type { Lesson, LessonStep } from '../content/schema.ts'

const PILLARS = ['TAC', 'CAL', 'FIN', 'EST', 'MED', 'ANA', 'APE']
const SQUARE_SET = new Set<string>(SQUARES)
/** Largo máximo de cada `why` de un quiz. */
export const WHY_MAX = 120

const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0

/**
 * Valida estructura y legalidad (chess.js) de una lección.
 * Devuelve la lista de errores (vacía = válida). La comprobación con Stockfish
 * la hace scripts/validate-content.ts.
 */
export function validateLesson(l: unknown): string[] {
  const errs: string[] = []
  const lesson = l as Partial<Lesson>
  if (!lesson || typeof lesson !== 'object') return ['no es un objeto']
  if (!isStr(lesson.id) || !/^N[1-5]-(TAC|CAL|FIN|EST|MED|ANA|APE)-\d{2}$/.test(lesson.id))
    errs.push(`id inválido: ${lesson.id}`)
  if (!isStr(lesson.title)) errs.push('falta title')
  if (!isStr(lesson.summary)) errs.push('falta summary')
  if (![1, 2, 3, 4, 5].includes(lesson.level as number)) errs.push('level debe ser 1–5')
  if (!PILLARS.includes(lesson.pillar as string)) errs.push('pillar inválido')
  if (lesson.id && lesson.level && lesson.pillar && !lesson.id.startsWith(`N${lesson.level}-${lesson.pillar}-`))
    errs.push('id no coincide con level/pillar')
  if (!Array.isArray(lesson.objectives) || !lesson.objectives.every(isStr)) errs.push('objectives inválido')
  if (!Array.isArray(lesson.steps) || lesson.steps.length === 0) errs.push('steps vacío')
  else
    lesson.steps.forEach((s, i) => {
      errs.push(...validateStep(s).map((e) => `paso ${i + 1}: ${e}`))
      const o = (s as { objective?: unknown }).objective
      if (o !== undefined && (!Number.isInteger(o) || (o as number) < 0 || (o as number) >= (lesson.objectives?.length ?? 0)))
        errs.push(`paso ${i + 1}: objective debe ser el índice (desde 0) de un objetivo de la lección`)
      if (o !== undefined && s.type !== 'guess' && s.type !== 'quiz' && s.type !== 'play')
        errs.push(`paso ${i + 1}: objective solo vale en guess, quiz y play`)
    })
  return errs
}

function loadFen(fen: unknown, errs: string[]): Chess | null {
  if (!isStr(fen)) {
    errs.push('falta fen')
    return null
  }
  try {
    return new Chess(fen)
  } catch (e) {
    errs.push(`FEN inválido (${(e as Error).message})`)
    return null
  }
}

function playSans(chess: Chess, sans: unknown, errs: string[]) {
  if (!Array.isArray(sans) || sans.length === 0) {
    errs.push('lista de jugadas vacía')
    return
  }
  for (const san of sans) {
    try {
      chess.move(san as string)
    } catch {
      errs.push(`jugada ilegal "${san}" en ${chess.fen()}`)
      return
    }
  }
}

export function validateStep(s: LessonStep): string[] {
  const errs: string[] = []
  if (!isStr(s.text)) errs.push('falta text')
  for (const a of s.arrows ?? [])
    if (!/^[a-h][1-8][a-h][1-8]$/.test(a)) errs.push(`flecha inválida ${a}`)
  for (const h of s.highlights ?? []) if (!SQUARE_SET.has(h)) errs.push(`casilla inválida ${h}`)
  switch (s.type) {
    case 'explain':
      loadFen(s.fen, errs)
      break
    case 'demo': {
      const c = loadFen(s.fen, errs)
      if (c) playSans(c, s.moves, errs)
      if (s.notes && s.notes.length > s.moves.length) errs.push('más notas que jugadas')
      break
    }
    case 'guess': {
      const c = loadFen(s.fen, errs)
      if (c) playSans(c, s.solution, errs)
      if (s.solution?.length % 2 === 0) errs.push('la solución debe acabar en jugada del alumno')
      if (!isStr(s.success)) errs.push('falta success')
      if (s.exact !== undefined && typeof s.exact !== 'boolean') errs.push('exact debe ser true/false')
      if (s.alsoAccept !== undefined) {
        if (s.solution?.length !== 1) errs.push('alsoAccept solo vale con soluciones de una jugada')
        else
          for (const alt of s.alsoAccept) {
            const t = loadFen(s.fen, errs)
            if (t) playSans(t, [alt], errs)
          }
      }
      break
    }
    case 'quiz':
      if (s.fen !== undefined) loadFen(s.fen, errs)
      if (!Array.isArray(s.options) || s.options.length < 2 || !s.options.every(isStr))
        errs.push('options necesita ≥ 2 textos')
      else if (!Number.isInteger(s.answer) || s.answer < 0 || s.answer >= s.options.length)
        errs.push('answer fuera de rango')
      if (!isStr(s.explanation)) errs.push('falta explanation')
      if (s.why !== undefined) {
        if (!Array.isArray(s.why) || !Array.isArray(s.options) || s.why.length !== s.options.length)
          errs.push('why necesita un texto por opción')
        else
          s.why.forEach((w, k) => {
            if (typeof w !== 'string') errs.push(`why[${k}] no es texto`)
            else if (k === s.answer && w.trim()) errs.push('why de la respuesta correcta debe ir vacío')
            else if (k !== s.answer && !w.trim()) errs.push(`falta why[${k}]`)
            else if (w.length > WHY_MAX) errs.push(`why[${k}] pasa de ${WHY_MAX} caracteres`)
          })
      }
      break
    case 'play': {
      const c = loadFen(s.fen, errs)
      if (!['win', 'draw', 'mate', 'promote'].includes(s.goal)) errs.push(`goal inválido: ${s.goal}`)
      if (s.side !== 'white' && s.side !== 'black') errs.push('side debe ser white o black')
      if (s.maxMoves !== undefined && (!Number.isInteger(s.maxMoves) || s.maxMoves < 1)) errs.push('maxMoves debe ser un entero ≥ 1')
      if (s.goal === 'draw' && s.maxMoves === undefined) errs.push('con goal draw hace falta maxMoves (las jugadas que hay que aguantar)')
      if (!isStr(s.success)) errs.push('falta success')
      if (c) {
        if ((c.turn() === 'w' ? 'white' : 'black') !== s.side) errs.push('side debe ser el bando que mueve en fen')
        if (c.isGameOver()) errs.push('la posición ya está terminada')
        if (s.goal === 'promote' && !c.board().flat().some((p) => p?.type === 'p' && p.color === c.turn()))
          errs.push('goal promote sin peones del alumno')
      }
      break
    }
    default:
      errs.push(`tipo desconocido ${(s as { type: string }).type}`)
  }
  return errs
}

/** Posiciones (FEN antes de la jugada) de cada jugada del alumno en un paso "guess". */
export function guessUserPositions(fen: string, solution: string[]) {
  const chess = new Chess(fen)
  return solution.flatMap((san, i) => {
    const before = chess.fen()
    const m = chess.move(san)
    return i % 2 === 0 ? [{ fen: before, uci: m.from + m.to + (m.promotion ?? ''), san: m.san }] : []
  })
}

/** Puntuación única (cp desde el bando que mueve); mate en N = ±(MATE_SCORE − N). */
export const MATE_SCORE = 100000
export function engineScore(i: { cp?: number; mate?: number }): number {
  if (i.mate !== undefined) return i.mate > 0 ? MATE_SCORE - i.mate : -MATE_SCORE - i.mate
  return i.cp ?? 0
}

/** A partir de esta ventaja (cp) la posición se considera ganada a efectos de tolerancia. */
export const WIN_SCORE = 500

export interface GuessMoveCheck {
  san: string
  uci: string
  /** Puntuación de la jugada del alumno (desde su bando). */
  played: number
  /** Las dos mejores del motor (MultiPV 2), desde el bando que mueve. */
  lines: { uci: string; score: number }[]
}

/**
 * Juzga una jugada del alumno en un paso "guess": error si pierde más de `tolerance` cp frente a la mejor;
 * aviso si otra jugada es casi igual de buena (el visor solo acepta la de la solución, salvo mates en 1).
 */
export function assessGuessMove(c: GuessMoveCheck, tolerance = 60, ambiguity = 30, accepted: string[] = []) {
  const best = c.lines[0]
  const out: { error?: string; warning?: string } = {}
  if (!best) return out
  // Con ventaja decisiva (≥ WIN_SCORE, o mate) cualquier jugada que la conserve vale: ganar más rápido no es un error.
  const cap = (x: number) => Math.max(-WIN_SCORE, Math.min(WIN_SCORE, x))
  const loss = best.uci === c.uci ? 0 : cap(best.score) - cap(c.played)
  if (loss > tolerance) out.error = `${c.san} pierde ${loss} cp frente a ${best.uci}`
  const alt = c.lines.find((l) => l.uci !== c.uci && !accepted.includes(l.uci))
  const mateIn1 = MATE_SCORE - 1
  const bothMate = alt && alt.score > MATE_SCORE / 2 && c.played > MATE_SCORE / 2
  // Entre dos mates solo hay duda si la alternativa es igual de rápida (dos mates en 1 los acepta el visor).
  const close = alt && (bothMate ? alt.score >= c.played && c.played !== mateIn1 : alt.score >= c.played - ambiguity)
  if (alt && close)
    out.warning = `${c.san}: ${alt.uci} es casi igual de buena (${alt.score} frente a ${c.played})`
  return out
}

/** Etiquetas de puzzles de la lección que no existen en el dataset. */
export function unknownThemes(lesson: Pick<Lesson, 'puzzleThemes'>, known: Iterable<string>): string[] {
  const set = new Set(known)
  return (lesson.puzzleThemes ?? []).filter((t) => !set.has(t))
}

/** Con objetivo de tablas, la posición inicial no puede ser peor que esto (cp desde el alumno). */
export const PLAY_DRAW_MIN = -60

/**
 * ¿Se puede cumplir el objetivo de un paso `play` desde su posición inicial? `score`: evaluación de Stockfish
 * desde el bando del alumno (mate en N = MATE_SCORE − N). Devuelve el error o null.
 */
export function assessPlayStart(s: { goal: string; maxMoves?: number; score: number }): string | null {
  const mate = s.score > MATE_SCORE / 2 ? MATE_SCORE - s.score : null
  if (s.goal === 'draw')
    return s.score >= PLAY_DRAW_MIN ? null : `objetivo no alcanzable: tablas pedidas pero la evaluación es ${s.score}`
  if (s.score < WIN_SCORE) return `objetivo no alcanzable: hace falta ventaja ganadora (≥ ${WIN_SCORE}) y la evaluación es ${s.score}`
  if (s.goal === 'mate' && s.maxMoves !== undefined) {
    if (mate === null) return `no se ve mate en ≤ ${s.maxMoves} (evaluación ${s.score}); sube maxMoves o acorta la posición`
    if (mate > s.maxMoves) return `el mate más rápido es en ${mate} y maxMoves es ${s.maxMoves}`
  }
  return null
}
