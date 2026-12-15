import type { Lesson, QuizStep } from '../content/schema.ts'

/**
 * Reglas pedagógicas de las lecciones (auditoría 14-12-2026). Son avisos: el validador
 * (scripts/validate-content.ts) los convierte en errores con `--strict-rules` o `--strict`.
 */

/**
 * A-01: la correcta no puede ser más de este factor más larga que la opción más larga de las demás.
 * Desde la Fase 3e es 1: la correcta nunca puede ser estrictamente la más larga (era 1,3×).
 */
export const QUIZ_LENGTH_RATIO = 1
/** A-01: si todas las opciones caben en este número de caracteres (una palabra: «Torre», «El caballo»), la longitud no delata nada. */
export const QUIZ_SHORT_OPTION = 12
/** A-04: niveles con mínimo de práctica por lección. */
export const PRACTICE_MIN_LEVEL = 3
/** A-04: ejercicios de tablero (`guess`) que bastan por sí solos. */
export const PRACTICE_MIN_GUESSES = 2

/** Una opción incorrecta tiene su `why` (texto no vacío). */
const hasAllWhy = (q: QuizStep) =>
  q.options.every((_, i) => i === q.answer || (typeof q.why?.[i] === 'string' && q.why[i].trim().length > 0))

/** Quiz «elige el plan / la jugada» sobre una posición: con `fen` y un `why` en cada opción incorrecta. */
export const isPositionQuiz = (q: QuizStep) => typeof q.fen === 'string' && q.fen.length > 0 && hasAllWhy(q)

/**
 * A-01: avisa de los quiz cuya respuesta correcta se delata por su longitud
 * (más de `ratio` veces la siguiente opción más larga), salvo si todas las opciones son cortas.
 */
export function quizLengthWarnings(lesson: Pick<Lesson, 'steps'>, ratio = QUIZ_LENGTH_RATIO): string[] {
  const out: string[] = []
  for (const [i, s] of lesson.steps.entries()) {
    if (s.type !== 'quiz' || s.options.length < 2) continue
    if (s.options.every((o) => o.length <= QUIZ_SHORT_OPTION)) continue
    const right = s.options[s.answer]?.length ?? 0
    const longestWrong = Math.max(...s.options.filter((_, k) => k !== s.answer).map((o) => o.length))
    if (right > ratio * longestWrong)
      out.push(
        `paso ${i + 1}: la opción correcta (${right} caracteres) es más larga que todas las demás (${longestWrong}); ` +
          'alarga los distractores o acorta la correcta',
      )
  }
  return out
}

/** Recuento de práctica de una lección. */
export function practiceCount(lesson: Pick<Lesson, 'steps'>) {
  let guesses = 0
  let positionQuizzes = 0
  for (const s of lesson.steps)
    if (s.type === 'guess' || s.type === 'play') guesses++
    else if (s.type === 'quiz' && isPositionQuiz(s)) positionQuizzes++
  return { guesses, positionQuizzes }
}

/**
 * A-04: en N3–N5 cada lección necesita al menos 2 ejercicios de tablero (`guess`) o un quiz
 * sobre una posición (`fen`) con `why` en cada opción incorrecta.
 */
export function practiceWarnings(lesson: Pick<Lesson, 'level' | 'steps'>): string[] {
  if (lesson.level < PRACTICE_MIN_LEVEL) return []
  const { guesses, positionQuizzes } = practiceCount(lesson)
  if (guesses >= PRACTICE_MIN_GUESSES || positionQuizzes >= 1) return []
  return [
    `poca práctica: ${guesses} ejercicio(s) de tablero y ${positionQuizzes} quiz con posición; ` +
      `pide ≥${PRACTICE_MIN_GUESSES} ejercicios «guess» o ≥1 quiz con «fen» y «why» en cada opción incorrecta`,
  ]
}

/** Estadística A-01 de un conjunto de lecciones: en cuántos quiz la correcta es estrictamente la más larga. */
export function quizLengthStats(lessons: Pick<Lesson, 'steps'>[]) {
  let quizzes = 0
  let longest = 0
  for (const l of lessons)
    for (const s of l.steps)
      if (s.type === 'quiz' && s.options.length > 1) {
        quizzes++
        const right = s.options[s.answer]?.length ?? 0
        if (s.options.every((o, k) => k === s.answer || o.length < right)) longest++
      }
  return { quizzes, longest }
}
