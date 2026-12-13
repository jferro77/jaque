const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

/** Elementos que pueden recibir el foco dentro de `root`, en orden. */
export function focusables(root: HTMLElement | null): HTMLElement[] {
  return root ? [...root.querySelectorAll<HTMLElement>(FOCUSABLE)] : []
}

/** Con Tab, el foco da la vuelta dentro de `root` (diálogos modales). */
export function trapFocus(e: KeyboardEvent, root: HTMLElement | null) {
  const items = focusables(root)
  if (!items.length) return
  const first = items[0]
  const last = items[items.length - 1]
  if (!root!.contains(document.activeElement)) {
    e.preventDefault()
    ;(e.shiftKey ? last : first).focus()
  } else if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}
