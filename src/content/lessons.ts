import type { Lesson } from './schema'

const modules = import.meta.glob<Lesson>('./lessons/*.json', { eager: true, import: 'default' })

/** Todas las lecciones de src/content/lessons/, ordenadas por id. */
export const LESSONS: Lesson[] = Object.values(modules).sort((a, b) => a.id.localeCompare(b.id))
