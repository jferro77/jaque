import { useEffect, useState } from 'react'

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
  document.documentElement.dataset.board = getBoardTheme()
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

/** `night` (nombre antiguo) es ahora «del tema»: los colores del tablero de Arcade o de Cuaderno. */
export type BoardTheme = 'night' | 'slate' | 'wood' | 'sea'
const BOARD_KEY = 'jaque:board'

export function getBoardTheme(): BoardTheme {
  const v = localStorage.getItem(BOARD_KEY)
  return v === 'slate' || v === 'wood' || v === 'sea' ? v : 'night'
}

export function setBoardTheme(t: BoardTheme) {
  localStorage.setItem(BOARD_KEY, t)
  document.documentElement.dataset.board = t
}
