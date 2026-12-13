import { getSupabase, supabaseConfigured } from './supabase'

/**
 * Registro de errores en producción (auditoría E-03): tabla `client_errors` (migración 0005).
 * Como mucho 5 informes por sesión, sin repetir el mismo, y sin datos personales: se quitan correos,
 * query y hash de las URL y cadenas largas que parezcan claves; la vista es solo el nombre de la pantalla.
 */
export type ErrorKind = 'render' | 'error' | 'rejection'

export interface ErrorRow {
  kind: ErrorKind
  message: string
  stack: string | null
  view: string
  version: string
}

export const MAX_REPORTS = 5
const LIMITS = { message: 500, stack: 4000, view: 40, version: 40 }

/** Quita lo que pueda identificar a alguien de un texto de error. */
export function scrub(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[correo]')
    .replace(/(https?:\/\/[^\s?#)]*)[?#][^\s)]*/g, '$1')
    .replace(/\b(eyJ[\w-]+\.[\w-]+\.[\w-]+|[A-Za-z0-9_-]{32,})\b/g, '[…]')
}

/** Pantalla actual: solo el parámetro `v` (sin ids de partida ni FEN). */
export function viewName(search: string): string {
  return (new URLSearchParams(search).get('v') ?? 'home').replace(/[^a-z]/gi, '').slice(0, LIMITS.view) || 'home'
}

export function errorRow(kind: ErrorKind, err: unknown, search: string, version: string): ErrorRow {
  const e = err instanceof Error ? err : null
  const message = scrub(e ? `${e.name}: ${e.message}` : String(err)).slice(0, LIMITS.message) || '(sin mensaje)'
  const stack = e?.stack ? scrub(e.stack).slice(0, LIMITS.stack) : null
  return { kind, message, stack, view: viewName(search), version: version.slice(0, LIMITS.version) }
}

/** Crea el que envía: cuenta los informes de la sesión y descarta los repetidos. */
export function createReporter(send: (row: ErrorRow) => Promise<unknown>, version: string) {
  let sent = 0
  const seen = new Set<string>()
  return (kind: ErrorKind, err: unknown, search = typeof location === 'undefined' ? '' : location.search) => {
    if (sent >= MAX_REPORTS) return
    try {
      const row = errorRow(kind, err, search, version)
      if (seen.has(row.message)) return
      seen.add(row.message)
      sent++
      send(row).catch(() => {})
    } catch {
      // Informar de un error nunca debe provocar otro.
    }
  }
}

/** El de la app: solo en producción y con Supabase configurado. */
export const reportError = createReporter(async (row) => {
  if (!import.meta.env.PROD || !supabaseConfigured) return
  const supabase = await getSupabase()
  // Sin .select(): la tabla no deja leer a los clientes.
  await supabase?.from('client_errors').insert(row)
}, __APP_VERSION__)
