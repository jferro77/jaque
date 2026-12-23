import { readJson } from '../../lib/storage'
import type { ChapterId } from './steps'

/** Tutorial guiado: 'pending' = toca enseñar el corto al llegar a Inicio; 'done' = visto o saltado. */
const KEY = 'jaque:tour'
/** Capítulos del tutorial completo ya vistos. */
const CHAPTERS_KEY = 'jaque:tour-chapters'

/** Se llama al terminar (o saltar) la introducción; a quien ya lo vio no se le repite. */
export function queueTour() {
  if (localStorage.getItem(KEY) !== 'done') localStorage.setItem(KEY, 'pending')
}

export const tourPending = () => localStorage.getItem(KEY) === 'pending'
export const tourSeen = () => localStorage.setItem(KEY, 'done')

export const chaptersSeen = () => new Set(readJson<ChapterId[]>(localStorage, CHAPTERS_KEY) ?? [])
export const chapterSeen = (id: ChapterId) => localStorage.setItem(CHAPTERS_KEY, JSON.stringify([...chaptersSeen().add(id)]))
