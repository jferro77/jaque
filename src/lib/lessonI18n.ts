import type { Lesson } from '../content/schema.ts'
import { localSan } from './notation.ts'

/**
 * Traducciones de lecciones (Fase 6d). Una lección traducida vive en `src/content/lessons-<idioma>/<id>.json`
 * con el mismo esquema; si no existe, se enseña la española. Solo cambia el texto: el validador
 * (`translationErrors`) exige que posiciones, jugadas, respuestas y número de opciones sean idénticos.
 *
 * Dentro del texto, las jugadas pueden ir marcadas en SAN inglesa neutra, `{Nf3}`, y se muestran con las
 * letras del idioma de la interfaz («Cf3» en español).
 */

/** Campos de texto libre de una lección o de un paso: lo único que puede cambiar al traducir. */
const TEXT_KEYS = new Set(['title', 'summary', 'objectives', 'text', 'notes', 'hint', 'success', 'failure', 'options', 'explanation', 'why'])

const SAN_MARK = /\{((?:[NBRQK][a-h]?[1-8]?x?[a-h][1-8]|[a-h](?:x[a-h])?[1-8](?:=[NBRQ])?|O-O(?:-O)?)[+#]?)\}/g

/** Sustituye las marcas `{Nf3}` del texto por la jugada con las letras del idioma. */
export function renderMoves(text: string, lang?: string): string {
  return text.replace(SAN_MARK, (_, san: string) => localSan(san, lang))
}

/** Marcas `{…}` del texto que no son una jugada SAN válida (errores de escritura en la traducción). */
export function badMoveMarks(text: string): string[] {
  return [...text.matchAll(/\{([^{}]*)\}/g)].map((m) => m[0]).filter((m) => !new RegExp(`^${SAN_MARK.source}$`).test(m))
}

/** Copia de la lección con las marcas de jugada de todos sus textos ya en el idioma. */
export function localizeLesson(lesson: Lesson, lang?: string): Lesson {
  const walk = (v: unknown, key = ''): unknown =>
    typeof v === 'string'
      ? TEXT_KEYS.has(key) ? renderMoves(v, lang) : v
      : Array.isArray(v)
        ? v.map((x) => walk(x, key))
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k)]))
          : v
  return walk(lesson) as Lesson
}

/** Esqueleto de la lección: todo menos el texto (las listas de texto conservan su longitud). */
function skeleton(v: unknown, key = ''): unknown {
  if (typeof v === 'string') return TEXT_KEYS.has(key) ? '·' : v
  if (Array.isArray(v)) return v.map((x) => skeleton(x, key))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, skeleton(x, k)]))
  return v
}

/** Diferencias entre la lección original y su traducción fuera del texto, más marcas de jugada mal escritas. */
export function translationErrors(original: Lesson, translated: Lesson): string[] {
  const errors: string[] = []
  const a = skeleton(original) as Lesson
  const b = skeleton(translated) as Lesson
  const diff = (x: unknown, y: unknown, path: string) => {
    if (JSON.stringify(x) !== JSON.stringify(y)) errors.push(`${path} no coincide con la lección original`)
  }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)]))
    if (k !== 'steps') diff(a[k as keyof Lesson], b[k as keyof Lesson], k)
  if (a.steps?.length !== b.steps?.length) errors.push(`tiene ${b.steps?.length ?? 0} pasos y la original ${a.steps?.length ?? 0}`)
  else a.steps.forEach((s, i) => diff(s, b.steps[i], `paso ${i + 1}`))
  const texts: string[] = []
  const collect = (v: unknown, key = '') => {
    if (typeof v === 'string') {
      if (TEXT_KEYS.has(key)) texts.push(v)
    } else if (Array.isArray(v)) v.forEach((x) => collect(x, key))
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => collect(x, k))
  }
  collect(translated)
  for (const m of texts.flatMap(badMoveMarks)) errors.push(`marca de jugada no válida: ${m}`)
  return errors
}
