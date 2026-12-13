/** Lo mínimo de un KeyboardEvent que hace falta para decidir (así se prueba sin DOM). */
export interface KeyLike {
  key: string
  ctrlKey: boolean
  altKey: boolean
  metaKey: boolean
  target: EventTarget | null
}

const EDITABLE = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

/** El foco está en un campo de texto, desplegable o zona editable: las teclas son suyas. */
export function isEditableTarget(t: EventTarget | null): boolean {
  if (!t || typeof t !== 'object') return false
  const el = t as { tagName?: string; isContentEditable?: boolean }
  return el.isContentEditable === true || (typeof el.tagName === 'string' && EDITABLE.has(el.tagName.toUpperCase()))
}

/**
 * Flecha ← / → para un atajo global de la vista (ir a la jugada anterior/siguiente), o null si la tecla no
 * es para nosotros: con Ctrl, Alt o Meta (atajos del navegador o del sistema) o escribiendo en un campo.
 */
export function navArrow(e: KeyLike): -1 | 1 | null {
  if (e.ctrlKey || e.altKey || e.metaKey || isEditableTarget(e.target)) return null
  return e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : null
}
