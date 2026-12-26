import { Chess } from './chessjs.ts'
import { isNative } from './native'

const START = new Chess().fen()

/** Cabeceras PGN mínimas (Event, Site, Date, White, Black, Result) y las extra que se pasen. */
export interface PgnHeaders {
  white?: string
  black?: string
  result?: string
  /** AAAA.MM.DD */
  date?: string
  event?: string
  site?: string
  variant?: string
}

/**
 * MEJ-004: PGN de una partida o línea desde `startFen` con jugadas en SAN inglesa (o UCI). Si no empieza en la
 * posición inicial lleva `[SetUp "1"]` y `[FEN …]`. Se para en la primera jugada ilegal.
 */
export function toPgn(startFen: string, moves: string[], h: PgnHeaders = {}): string {
  const c = new Chess(startFen)
  for (const m of moves) {
    try {
      if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m)) c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
      else c.move(m)
    } catch {
      break
    }
  }
  const result = h.result ?? '*'
  c.setHeader('Event', h.event ?? '?')
  c.setHeader('Site', h.site ?? 'Jaque')
  c.setHeader('Date', h.date ?? '????.??.??')
  c.setHeader('White', h.white ?? '?')
  c.setHeader('Black', h.black ?? '?')
  c.setHeader('Result', result)
  if (h.variant) c.setHeader('Variant', h.variant)
  if (startFen !== START) {
    c.setHeader('SetUp', '1')
    c.setHeader('FEN', startFen)
  }
  const pgn = c.pgn()
  return pgn.endsWith(result) ? pgn : `${pgn} ${result}`.trim()
}

/** Fecha PGN (AAAA.MM.DD) de un instante. */
export function pgnDate(ms: number): string {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`
}

/** Copia al portapapeles; devuelve si se pudo. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Sin permiso o sin API (contexto no seguro): se prueba con una zona de texto oculta.
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

/** ¿Hay hoja de compartir del sistema? (navegadores móviles y algunos de escritorio). */
export const canShare = (): boolean => typeof navigator !== 'undefined' && typeof navigator.share === 'function'

/**
 * Comparte con la hoja del sistema; si no la hay, copia. `'shared'`, `'copied'`, `'cancelled'` (el usuario cerró la
 * hoja) o `'failed'`.
 */
export async function shareText(text: string, title: string): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  // La WebView de Android no tiene `navigator.share`: la hoja del sistema la abre el complemento.
  if (isNative()) {
    try {
      const { Share } = await import('@capacitor/share')
      await Share.share({ title, text })
      return 'shared'
    } catch (e) {
      if (/cancel/i.test((e as Error)?.message ?? '')) return 'cancelled'
    }
  }
  if (canShare()) {
    try {
      await navigator.share({ title, text })
      return 'shared'
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'cancelled'
    }
  }
  return (await copyText(text)) ? 'copied' : 'failed'
}
