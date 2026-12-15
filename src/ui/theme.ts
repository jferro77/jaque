import { useEffect, useState } from 'react'

export type ThemePref = 'system' | 'light' | 'dark'
const KEY = 'jaque:theme'
const EVENT = 'jaque:theme'

export function getThemePref(): ThemePref {
  const v = localStorage.getItem(KEY)
  return v === 'light' || v === 'dark' ? v : 'system'
}

function resolved(pref: ThemePref): 'light' | 'dark' {
  if (pref !== 'system') return pref
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Aplica el tema al documento (atributo `data-theme` y color de la barra del navegador). */
export function applyTheme(pref = getThemePref()) {
  const t = resolved(pref)
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#14121f' : '#f2f3f8')
}

export function setThemePref(pref: ThemePref) {
  if (pref === 'system') localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, pref)
  applyTheme(pref)
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function initTheme() {
  applyTheme()
  document.documentElement.dataset.board = getBoardTheme()
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme())
}

export function useThemePref(): ThemePref {
  const [pref, setPref] = useState(getThemePref)
  useEffect(() => {
    const on = () => setPref(getThemePref())
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  return pref
}

// ---------- Colores del tablero ----------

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
