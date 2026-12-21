import { useEffect, useState } from 'react'
import { itemById } from '../lib/collection'

/**
 * Temas de Jaque (Fase 3 de diversión): **B · Arcade neón** (oscuro) y **C · Cuaderno** (papel claro).
 * Sustituyen a «Nocturno» (que tenía modo claro, oscuro y «como el sistema»).
 * El documento lleva `data-theme="arcade|cuaderno"`; los tokens están en `src/index.css`.
 */
export type ThemeId = 'arcade' | 'cuaderno'
export const THEMES: readonly ThemeId[] = ['arcade', 'cuaderno']
const KEY = 'jaque:theme'
const EVENT = 'jaque:theme'

/** Color de la barra del navegador / Android por tema. */
export const THEME_BAR: Record<ThemeId, string> = { arcade: '#07060f', cuaderno: '#f5ead6' }

const isTheme = (v: string | null): v is ThemeId => v === 'arcade' || v === 'cuaderno'

/**
 * Lo guardado → tema. Cualquier valor de «Nocturno» ('light', 'dark' o nada = «como el sistema») pasa a Arcade
 * sin preguntar: es el más parecido (fondo oscuro y lima).
 */
export function migrateTheme(stored: string | null): ThemeId {
  return isTheme(stored) ? stored : 'arcade'
}

export function getTheme(): ThemeId {
  return migrateTheme(localStorage.getItem(KEY))
}

/** Aplica el tema al documento (atributo `data-theme` y color de la barra del navegador). */
export function applyTheme(theme = getTheme()) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_BAR[theme])
}

export function setTheme(theme: ThemeId) {
  localStorage.setItem(KEY, theme)
  applyTheme(theme)
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function initTheme() {
  // Migración de «Nocturno»: se guarda ya el tema nuevo para que no dependa del sistema.
  const stored = localStorage.getItem(KEY)
  if (!isTheme(stored)) localStorage.setItem(KEY, migrateTheme(stored))
  applyTheme()
  applyBoard()
  applyPieces()
}

// ---------- Piezas (Diversión F7) ----------

const PIECES_KEY = 'jaque:pieces'

export function getPieces(): string {
  const v = localStorage.getItem(PIECES_KEY)
  return v && itemById(`pieces:${v}`) ? v : 'classic'
}

/** Acabado de las piezas: `data-pieces` en el documento (filtros por variable en `index.css`). */
export function applyPieces(p = getPieces()) {
  document.documentElement.dataset.pieces = p
}

export function setPieces(p: string) {
  localStorage.setItem(PIECES_KEY, p)
  applyPieces(p)
}

export function useTheme(): ThemeId {
  const [theme, set] = useState(getTheme)
  useEffect(() => {
    const on = () => set(getTheme())
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  return theme
}

// ---------- Colores del tablero ----------

/**
 * Id del tablero (`value` de un desbloqueable de tipo `board`, ver `lib/collection.ts`). `night` (nombre antiguo) es
 * «del tema»: los colores del tablero de Arcade o de Cuaderno. Los demás ponen sus colores en `:root` en línea.
 */
export type BoardTheme = string
const BOARD_KEY = 'jaque:board'

export function getBoardTheme(): BoardTheme {
  const v = localStorage.getItem(BOARD_KEY)
  return v && itemById(`board:${v}`) ? v : 'night'
}

/** Pone los colores del tablero en el documento. */
export function applyBoard(b: BoardTheme = getBoardTheme()) {
  const el = document.documentElement
  el.dataset.board = b
  const it = itemById(`board:${b}`)
  if (it?.light && it.dark) {
    el.style.setProperty('--board-light', it.light)
    el.style.setProperty('--board-dark', it.dark)
  } else {
    el.style.removeProperty('--board-light')
    el.style.removeProperty('--board-dark')
  }
}

export function setBoardTheme(b: BoardTheme) {
  localStorage.setItem(BOARD_KEY, b)
  applyBoard(b)
}
