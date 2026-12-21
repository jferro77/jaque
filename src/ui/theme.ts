import { useEffect, useState } from 'react'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { itemById } from '../lib/collection'

/**
 * Temas de Jaque (Fase 3 de diversión): **B · Arcade neón** y **C · Cuaderno**, cada uno en modo claro u oscuro.
 * Por defecto cada tema va en su modo de siempre (Arcade oscuro, Cuaderno claro); el ajuste «Modo» (Claro / Oscuro /
 * Automático = como el sistema) lo cambia. El documento lleva `data-theme="arcade|cuaderno"` y
 * `data-mode="light|dark"` (el modo ya resuelto); los tokens están en `src/index.css`.
 */
export type ThemeId = 'arcade' | 'cuaderno'
export const THEMES: readonly ThemeId[] = ['arcade', 'cuaderno']
export type Mode = 'light' | 'dark'
/** Ajuste «Modo». `null` (sin elegir) = el modo propio del tema. */
export type ModePref = Mode | 'auto'
export const MODE_PREFS: readonly ModePref[] = ['light', 'dark', 'auto']
const KEY = 'jaque:theme'
const MODE_KEY = 'jaque:mode'
const EVENT = 'jaque:theme'

/** Modo propio de cada tema (el que tiene si no se elige otro). */
export const NATIVE_MODE: Record<ThemeId, Mode> = { arcade: 'dark', cuaderno: 'light' }

/** Color de la barra del navegador / Android por tema y modo (= color de fondo de la app). */
export const THEME_BAR: Record<ThemeId, Record<Mode, string>> = {
  arcade: { dark: '#07060f', light: '#f3f1fb' },
  cuaderno: { light: '#f5ead6', dark: '#1d1813' },
}

const isTheme = (v: string | null): v is ThemeId => v === 'arcade' || v === 'cuaderno'
const isModePref = (v: string | null): v is ModePref => v === 'light' || v === 'dark' || v === 'auto'

/**
 * Lo guardado → tema. Cualquier valor de «Nocturno» ('light', 'dark' o nada = «como el sistema») pasa a Arcade
 * sin preguntar: es el más parecido (fondo oscuro y lima).
 */
export function migrateTheme(stored: string | null): ThemeId {
  return isTheme(stored) ? stored : 'arcade'
}

/**
 * Lo guardado → ajuste «Modo» (`null` = el del tema). Si aún no hay modo guardado y el tema guardado es de
 * «Nocturno», se respeta lo que se eligió entonces: 'light' → Claro; 'dark' y «como el sistema» (nada) no cambian
 * nada (Arcade ya es oscuro, y antes de la Fase 3 «como el sistema» acabó en Arcade oscuro).
 */
export function migrateMode(storedMode: string | null, storedTheme: string | null): ModePref | null {
  if (isModePref(storedMode)) return storedMode
  if (storedTheme === 'light') return 'light'
  return null
}

/** Modo en pantalla según el tema, el ajuste y si el sistema está en oscuro. */
export function resolveMode(theme: ThemeId, pref: ModePref | null, systemDark: boolean): Mode {
  if (pref === 'auto') return systemDark ? 'dark' : 'light'
  return pref ?? NATIVE_MODE[theme]
}

const systemDark = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches

export function getTheme(): ThemeId {
  return migrateTheme(localStorage.getItem(KEY))
}

export function getModePref(): ModePref | null {
  return migrateMode(localStorage.getItem(MODE_KEY), localStorage.getItem(KEY))
}

export function getMode(theme = getTheme()): Mode {
  return resolveMode(theme, getModePref(), systemDark())
}

/** Aplica tema y modo al documento (`data-theme`, `data-mode`, barra del navegador y barra de estado de Android). */
export function applyTheme(theme = getTheme()) {
  const mode = getMode(theme)
  const el = document.documentElement
  el.dataset.theme = theme
  el.dataset.mode = mode
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_BAR[theme][mode])
  // Android (borde a borde): iconos claros sobre fondo oscuro y al revés.
  if (Capacitor.isNativePlatform()) void SystemBars.setStyle({ style: mode === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
}

export function setTheme(theme: ThemeId) {
  localStorage.setItem(KEY, theme)
  applyTheme(theme)
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function setModePref(pref: ModePref) {
  localStorage.setItem(MODE_KEY, pref)
  applyTheme()
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function initTheme() {
  // Migración de «Nocturno»: se guarda ya el tema nuevo (y el modo claro si era el elegido).
  const stored = localStorage.getItem(KEY)
  if (!isTheme(stored)) {
    const pref = migrateMode(localStorage.getItem(MODE_KEY), stored)
    if (pref && !isModePref(localStorage.getItem(MODE_KEY))) localStorage.setItem(MODE_KEY, pref)
    localStorage.setItem(KEY, migrateTheme(stored))
  }
  applyTheme()
  applyBoard()
  applyPieces()
  // «Automático»: sigue al sistema en vivo.
  if (typeof matchMedia === 'function')
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (getModePref() !== 'auto') return
      applyTheme()
      window.dispatchEvent(new CustomEvent(EVENT))
    })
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

/** Modo en pantalla (claro/oscuro) y el ajuste «Modo» guardado (`null` = el del tema). Se actualiza al cambiar. */
export function useThemeMode(): { mode: Mode; pref: ModePref | null } {
  const read = () => ({ mode: getMode(), pref: getModePref() })
  const [state, set] = useState(read)
  useEffect(() => {
    const on = () => set(read())
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  return state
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
