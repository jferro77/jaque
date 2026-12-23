/** Cálculo puro de dónde van el foco de luz y la tarjeta del tutorial. */
export interface Box {
  x: number
  y: number
  w: number
  h: number
}

const PAD = 6
const GAP = 14
const MIN_HOLE = 72

export interface Area {
  vw: number
  /** Franja libre: bajo la cabecera y sobre la barra inferior. */
  top: number
  bottom: number
  card: { w: number; h: number }
}

/** Alto máximo iluminado para que la tarjeta quepa debajo. */
const maxHole = (a: Area) => Math.max(MIN_HOLE, a.bottom - a.top - a.card.h - GAP * 3)

/** Cuánto hay que desplazar la página para que quepan la zona y, debajo, la tarjeta (0 = ya se ve bien). */
export function scrollNeeded(target: Box, a: Area): number {
  const h = Math.min(target.h + PAD * 2, maxHole(a))
  const y = target.y - PAD
  const first = a.top + GAP
  const last = Math.max(first, a.bottom - a.card.h - GAP * 2 - h)
  if (y < first - 1) return y - first
  if (y > last + 1) return y - last
  return 0
}

export function holeFor(target: Box, a: Area, pinned: boolean): Box {
  const x = Math.max(2, target.x - PAD)
  return {
    x,
    y: target.y - PAD,
    w: Math.min(a.vw - 2, target.x + target.w + PAD) - x,
    h: pinned ? target.h + PAD * 2 : Math.min(target.h + PAD * 2, maxHole(a)),
  }
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, Math.max(lo, hi)))

/** Esquina de la tarjeta: al lado (menú lateral), debajo, encima o, si no cabe, pegada al borde que deje ver más zona. */
export function cardAt(hole: Box | null, a: Area, beside: boolean): { x: number; y: number } {
  const { w, h } = a.card
  const maxX = a.vw - w - 12
  if (!hole) return { x: (a.vw - w) / 2, y: Math.max(a.top, (a.top + a.bottom - h) / 2) }
  if (beside) return { x: clamp(hole.x + hole.w + GAP, 12, maxX), y: clamp(hole.y, a.top + GAP, a.bottom - h - GAP) }
  const x = clamp(hole.x + (hole.w - w) / 2, 12, maxX)
  const below = hole.y + hole.h + GAP
  if (below + h <= a.bottom) return { x, y: below }
  const above = hole.y - GAP - h
  if (above >= a.top) return { x, y: above }
  const low = Math.max(a.top, a.bottom - h - GAP)
  const high = a.top + GAP
  const seenAbove = low - hole.y
  const seenBelow = hole.y + hole.h - (high + h)
  return { x, y: seenBelow > seenAbove ? high : low }
}

/** Recorta la zona iluminada para que la tarjeta no la pise (páginas que no pueden desplazarse más). */
export function trimHole(hole: Box, card: Box): Box {
  if (hole.x >= card.x + card.w || card.x >= hole.x + hole.w) return hole
  const end = hole.y + hole.h
  if (end <= card.y || hole.y >= card.y + card.h) return hole
  if (hole.y < card.y) return { ...hole, h: Math.max(0, card.y - GAP - hole.y) }
  const y = card.y + card.h + GAP
  return { ...hole, y, h: Math.max(0, end - y) }
}
