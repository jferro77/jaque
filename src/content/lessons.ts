import index from 'virtual:lesson-index'
import type { Lesson } from './schema'

/** Metadatos de una lección (sin pasos ni objetivos): lo que necesitan la lista, el plan y los informes. */
export type LessonMeta = Pick<Lesson, 'id' | 'title' | 'level' | 'pillar' | 'summary' | 'puzzleThemes'>

/** Índice de todas las lecciones de src/content/lessons/, ordenado por id (lo genera vite.config.ts). */
export const LESSONS: LessonMeta[] = index

// Cada lección es un trozo aparte: solo se descarga al abrirla (el service worker las guarda para offline).
const loaders = import.meta.glob<Lesson>('./lessons/*.json', { import: 'default' })

/** Lección completa por id, o null si no existe. */
export async function loadLesson(id: string): Promise<Lesson | null> {
  const load = loaders[`./lessons/${id}.json`]
  return load ? load() : null
}
