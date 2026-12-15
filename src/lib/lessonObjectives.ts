import type { Lesson } from '../content/schema.ts'

/**
 * Estado de cada objetivo al terminar una lección (M-04).
 * - ok: todos sus ejercicios jugados salieron a la primera.
 * - review: alguno se falló o necesitó pista/solución.
 * - pending: no hay datos (ningún ejercicio jugado en esta sesión o el objetivo no tiene ejercicio).
 * Sin el campo `objective` en los pasos no se sabe qué ejercicio va con qué objetivo: si todo salió a
 * la primera, todos quedan en ok; si no, todos en `mixed` (no se marca ninguno como logrado).
 */
export type ObjectiveState = 'ok' | 'review' | 'pending' | 'mixed'

export function lessonOutcome(lesson: Pick<Lesson, 'objectives' | 'steps'>, results: Record<number, boolean>) {
  const exercises = lesson.steps.flatMap((s, k) => (s.type === 'guess' || s.type === 'quiz' || s.type === 'play' ? [k] : []))
  const played = exercises.filter((k) => k in results)
  const failed = played.filter((k) => !results[k])
  const mapped = exercises.some((k) => {
    const s = lesson.steps[k]
    return (s.type === 'guess' || s.type === 'quiz' || s.type === 'play') && s.objective !== undefined
  })
  const stateOf = (ks: number[]): ObjectiveState => {
    const known = ks.filter((k) => k in results)
    if (!known.length) return 'pending'
    return known.every((k) => results[k]) ? 'ok' : 'review'
  }
  const states: ObjectiveState[] = lesson.objectives.map((_, j) => {
    if (mapped)
      return stateOf(
        exercises.filter((k) => {
          const s = lesson.steps[k]
          return (s.type === 'guess' || s.type === 'quiz' || s.type === 'play') && s.objective === j
        }),
      )
    const all = stateOf(exercises)
    return all === 'review' ? 'mixed' : all
  })
  return { states, played: played.length, firstTry: played.length - failed.length, failed }
}
