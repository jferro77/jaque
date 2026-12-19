/** MEJ-010: buscar lecciones por título, tema (pilar o tema de puzzles) o id. Lógica pura. */

/** Minúsculas y sin tildes, para que «clavada» encuentre «Clavadas» y «tactica» encuentre «Táctica». */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export interface Searchable {
  id: string
  title: string
  level: number
  pillar: string
  puzzleThemes?: string[]
}

/**
 * Lecciones que contienen todas las palabras de la búsqueda en su título, id, pilar o temas.
 * Primero las que lo tienen en el título; luego por nivel e id. `pillarName` y `themeName` dan los nombres visibles.
 */
export function searchLessons<L extends Searchable>(lessons: L[], query: string, pillarName: (p: string) => string, themeName: (t: string) => string): L[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const hits: { l: L; inTitle: boolean }[] = []
  for (const l of lessons) {
    const title = fold(l.title)
    const hay = [title, fold(l.id), fold(pillarName(l.pillar)), ...(l.puzzleThemes ?? []).flatMap((t) => [fold(t), fold(themeName(t))])].join(' · ')
    if (words.every((w) => hay.includes(w))) hits.push({ l, inTitle: words.every((w) => title.includes(w)) })
  }
  return hits.sort((a, b) => Number(b.inTitle) - Number(a.inTitle) || a.l.level - b.l.level || a.l.id.localeCompare(b.l.id)).map((h) => h.l)
}
