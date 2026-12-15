import { getLang, isOwnText, locale, t } from '../i18n/index.ts'
/** Formatos de fecha y ritmo para la interfaz. */

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

/** «hace 5 min», «hace 3 h», «ayer», «hace 4 días» o la fecha. */
export function timeAgo(ts: number, now = Date.now()): string {
  const d = now - ts
  if (d < MIN) return t('ahora')
  if (d < HOUR) return t('hace {n} min', { n: Math.floor(d / MIN) })
  if (d < DAY) return t('hace {n} h', { n: Math.floor(d / HOUR) })
  const days = Math.floor(d / DAY)
  if (days === 1) return t('ayer')
  if (days < 7) return t('hace {n} días', { n: days })
  const date = new Date(ts)
  const sameYear = date.getFullYear() === new Date(now).getFullYear()
  return date.toLocaleDateString(locale(), { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })
}

export const SPEED_NAMES: Record<string, string> = {
  ultraBullet: 'Ultrabullet',
  bullet: 'Bullet',
  blitz: 'Blitz',
  rapid: t('Rápida'),
  classical: t('Clásica'),
  correspondence: t('Correspondencia'),
  daily: t('Diaria'),
  untimed: t('Sin reloj'),
}

export const speedName = (s: string) => SPEED_NAMES[s] ?? (s ? s[0].toUpperCase() + s.slice(1) : '')

/** Número con el separador decimal del idioma: `84.55` → «84,6» en español, «84.6» en inglés. */
export const decimal = (n: number, digits = 1) => (getLang() === 'es' ? n.toFixed(digits).replace('.', ',') : n.toFixed(digits))

/** Porcentaje (el valor ya va de 0 a 100): «84,6 %». */
export const percent = (n: number, digits = 1) => `${decimal(n, digits)} %`

/** Mensaje de red común: «No hay conexión o Chess.com no responde. Inténtalo de nuevo.» */
export const networkError = (site = t('el servidor')) => t('No hay conexión o {site} no responde. Inténtalo de nuevo.', { site })

/** Palabras que delatan un mensaje técnico en inglés (de fetch, Supabase, el navegador…). */
const ENGLISH = /\b(the|failed|invalid|unable|cannot|could|not|is|are|error|unexpected|undefined|null|exceeded|request|token|user|aborted|denied)\b/i
const SPANISH_MARK = /[áéíóúñ¿¡]|\b(no|el|la|los|las|de|que|en|un|una|tu|ya|se)\b/i

/**
 * Convierte cualquier error en un texto en español apto para la interfaz. Los mensajes propios (ya en
 * español) pasan tal cual; los técnicos en inglés se traducen si se reconocen y, si no, se cambian por
 * `fallback`. `site` personaliza el aviso de red («No hay conexión o Lichess no responde…»).
 */
export function friendlyError(e: unknown, opts: { site?: string; fallback?: string } = {}): string {
  const fallback = opts.fallback ?? t('Algo ha fallado. Inténtalo de nuevo.')
  const msg = (e instanceof Error ? e.message : typeof e === 'string' ? e : '').trim()
  const name = e instanceof Error ? e.name : ''
  if (!msg) return fallback
  if (/failed to fetch|networkerror|network request failed|load failed|err_internet|err_network|offline/i.test(msg))
    return networkError(opts.site)
  if (name === 'AbortError' || /timed? ?out|timeout/i.test(msg)) return networkError(opts.site)
  if (/rate limit|too many requests|\b429\b/i.test(msg)) return t('Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.')
  if (/email.*(invalid|format)|invalid.*email/i.test(msg)) return t('Ese correo no parece válido. Revísalo.')
  if (name === 'SyntaxError' || /json/i.test(msg)) return t('La respuesta no tiene el formato esperado. Inténtalo más tarde.')
  if (/quota|storage.*full/i.test(msg) && !SPANISH_MARK.test(msg)) return t('El dispositivo no tiene espacio para guardar más datos.')
  // En inglés, los mensajes propios (ya traducidos) también parecen «técnicos»: se reconocen por el diccionario.
  if (ENGLISH.test(msg) && !SPANISH_MARK.test(msg) && !isOwnText(msg)) return fallback
  return msg
}
