import index from 'virtual:lesson-index'
import type { Lesson } from './schema'

/** Metadatos de una lección (sin pasos, objetivos ni resumen): lo que necesitan la lista, el plan y los informes. */
export type LessonMeta = Pick<Lesson, 'id' | 'title' | 'level' | 'pillar' | 'puzzleThemes'>

/** Índice de todas las lecciones de src/content/lessons/, ordenado por id (lo genera vite.config.ts). */
export const LESSONS: LessonMeta[] = index

/**
 * Lección completa por id, o null si no existe. El mapa de cargadores (uno por lección) va en otro trozo:
 * solo lo necesita el visor.
 */
export async function loadLesson(id: string): Promise<Lesson | null> {
  const { loaders } = await import('./lessonLoaders')
  const load = loaders[`./lessons/${id}.json`]
  return load ? load() : null
}
