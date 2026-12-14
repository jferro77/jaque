/**
 * Idiomas de la interfaz (Fase 6 de la auditoría). El español es el idioma de origen: los textos se escriben en
 * español dentro del código, envueltos en `t('…')`, y el propio texto es la clave. Cada traducción es un diccionario
 * «texto en español → texto traducido» (src/i18n/en.ts); si falta una entrada se muestra el español.
 *
 * - `t('Hola, {name}', { name })` sustituye `{name}`. Los plurales se escriben como dos textos («día»/«días»).
 * - El idioma se decide al arrancar (preferencia guardada o `navigator.language`) y el diccionario se carga antes
 *   que la app (main.tsx). Cambiarlo recarga la página: las tablas de textos que se crean al importar un módulo
 *   salen ya en el idioma nuevo.
 * - `src/i18n/i18n.test.ts` comprueba que cada `t('…')` del código tiene traducción.
 */

export type Lang = 'es' | 'en'

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'es', label: 'Español' },
  { id: 'en', label: 'English' },
]

export const LANG_KEY = 'jaque:lang'
/** Clave de `settings` (se sincroniza con la cuenta). */
export const LANG_SETTING = 'lang'

export const isLang = (v: unknown): v is Lang => v === 'es' || v === 'en'

/**
 * Idioma según el navegador: español para el español y las lenguas cercanas (portugués, italiano, catalán, gallego),
 * cuyos hablantes lo entienden mejor que el inglés; inglés para el resto.
 */
export function detectLang(languages: readonly string[] = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language]): Lang {
  for (const l of languages) {
    const base = l.toLowerCase().split('-')[0]
    if (base === 'en') return 'en'
    if (['es', 'pt', 'it', 'ca', 'gl', 'eu'].includes(base)) return 'es'
  }
  return languages.length ? 'en' : 'es'
}

export function stored(): Lang | null {
  try {
    if (typeof document === 'undefined') return null
    const v = localStorage.getItem(LANG_KEY)
    return isLang(v) ? v : null
  } catch {
    return null
  }
}

// Fuera del navegador (tests, scripts de Node) siempre español: Node también tiene `navigator.language`.
let current: Lang = stored() ?? (typeof document === 'undefined' ? 'es' : detectLang())
let dict: Record<string, string> = {}

export const getLang = (): Lang => current

/** BCP 47 para `Intl` y `toLocaleDateString`. */
export const locale = (): string => (current === 'en' ? 'en' : 'es')

/** Carga el diccionario del idioma actual (antes de importar la app). En español no hay nada que cargar. */
export async function loadLang(): Promise<void> {
  if (current === 'en') dict = (await import('./en/index.ts')).default
  applyDocumentLang()
}

/** Solo para tests: fija idioma y diccionario sin tocar el almacenamiento. */
export function setLangForTests(lang: Lang, d: Record<string, string> = {}) {
  current = lang
  dict = d
  ownPatterns = null
}

/** `lang` de `<html>`, la descripción y el manifiesto de la PWA en el idioma actual. */
export function applyDocumentLang() {
  if (typeof document === 'undefined') return
  document.documentElement.lang = current
  if (current === 'en') {
    document.title = 'Jaque — Learn chess'
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Learn chess with lessons by level, puzzles and a daily plan adapted to your games.')
  }
  const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
  if (link && current !== 'es') link.href = link.href.replace(/manifest\.webmanifest$/, `manifest-${current}.webmanifest`)
}

/** Traduce un texto escrito en español. `params` sustituye `{nombre}` (también en el español). */
export function t(es: string, params?: Record<string, string | number>): string {
  const s = (current === 'es' ? es : dict[es]) || es
  return params ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m)) : s
}

let ownPatterns: RegExp[] | null = null

/**
 * ¿Es `msg` uno de nuestros textos ya traducido (con o sin parámetros)? Lo usa `friendlyError` para no confundir un
 * mensaje propio en inglés con uno técnico del navegador. En español siempre es false (ahí se distingue por el idioma).
 */
export function isOwnText(msg: string): boolean {
  if (current === 'es') return false
  ownPatterns ??= Object.values(dict).map(
    (v) => new RegExp('^' + v.split(/\{\w+\}/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+?') + '$', 's'),
  )
  return ownPatterns.some((re) => re.test(msg))
}

/** Marca un texto para traducir sin traducirlo (se traduce después con `t(variable)`). */
export const tk = (es: string) => es
