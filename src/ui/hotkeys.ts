import { useEffect, useRef } from 'react'
import { isEditableTarget } from '../lib/keys'

/** Evento para abrir la ayuda de atajos (tecla `?` o desde Ajustes). */
export const SHORTCUTS_EVENT = 'jaque:shortcuts'
export const openShortcuts = () => window.dispatchEvent(new CustomEvent(SHORTCUTS_EVENT))

/**
 * MEJ-008: atajos de teclado de una pantalla. `map` va de tecla (`e.key` en minúsculas: 'p', 'enter', 'escape'…) a
 * acción; una acción `undefined` no se aplica. No actúan escribiendo en un campo ni con Ctrl/Alt/Meta; Enter y
 * espacio tampoco con el foco en un botón o enlace (ya lo pulsan ellos).
 */
export function useHotkeys(map: Record<string, (() => void) | undefined | false>) {
  const ref = useRef(map)
  useEffect(() => {
    ref.current = map
  })
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || isEditableTarget(e.target)) return
      const key = e.key.toLowerCase()
      if ((key === 'enter' || key === ' ') && e.target instanceof HTMLElement && e.target.closest('button, a, [role="button"]')) return
      // Un diálogo modal abierto se queda con las teclas.
      if (document.querySelector('[aria-modal="true"]')) return
      const fn = ref.current[key]
      if (!fn) return
      e.preventDefault()
      fn()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
}
