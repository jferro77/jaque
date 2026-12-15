import index from 'virtual:lesson-index'
import { getLang } from '../i18n'
import { localizeLesson } from '../lib/lessonI18n'
import type { Lesson, PlayStep } from './schema'

/** Metadatos de una lección (sin pasos, objetivos ni resumen): lo que necesitan la lista, el plan y los informes. */
export type LessonMeta = Pick<Lesson, 'id' | 'title' | 'level' | 'pillar' | 'puzzleThemes'> & { practices?: PracticeMeta[] }

/** Práctica jugable de una lección (NEW-002), tal como va en el índice. */
export type PracticeMeta = Pick<PlayStep, 'goal' | 'side' | 'fen' | 'maxMoves'> & { step: number }

/** Índice de todas las lecciones de src/content/lessons/, ordenado por id (lo genera vite.config.ts). */
export const LESSONS: LessonMeta[] = index.map(({ titles, ...l }) => ({ ...l, title: titles?.[getLang()] ?? l.title }))

/**
 * Lección completa por id, o null si no existe: la traducción al idioma de la interfaz si la hay (si no, la
 * española), con las jugadas marcadas `{Nf3}` ya en la notación del idioma. El mapa de cargadores (uno por lección) va en otro trozo:
 * solo lo necesita el visor.
 */
export async function loadLesson(id: string): Promise<Lesson | null> {
  const { loaders, translations } = await import('./lessonLoaders')
  const lang = getLang()
  const load = (lang !== 'es' && translations[`./lessons-${lang}/${id}.json`]) || loaders[`./lessons/${id}.json`]
  return load ? localizeLesson(await load(), lang) : null
}
