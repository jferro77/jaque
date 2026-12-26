/** Flecha del caballo en L (chessground solo las dibuja rectas): dos casillas en línea recta y una de lado. */

export interface ArrowStyle {
  color: string
  /** Grosor, en las unidades de los pinceles de chessground (64 = una casilla). */
  lineWidth: number
  hilite?: boolean
  /** A rayas (la amenaza de la revisión). */
  dashed?: boolean
}

const at = (sq: string) => [sq.charCodeAt(0) - 97, Number(sq[1]) - 1]

export function isKnightHop(uci: string): boolean {
  const [f1, r1] = at(uci)
  const [f2, r2] = at(uci.slice(2))
  return Math.abs(f1 - f2) * Math.abs(r1 - r2) === 2
}

/** Codo y destino en pantalla, en casillas desde el origen (x a la derecha, y hacia abajo). */
export function knightPath(uci: string, orientation: 'white' | 'black'): { corner: [number, number]; end: [number, number] } {
  const [f1, r1] = at(uci)
  const [f2, r2] = at(uci.slice(2))
  const s = orientation === 'white' ? 1 : -1
  const dx = (f2 - f1) * s
  const dy = (r1 - r2) * s
  return { corner: Math.abs(dx) === 2 ? [dx, 0] : [0, dy], end: [dx, dy] }
}

/** Dibujo SVG de la flecha, en un lienzo de 100×100 por casilla centrado en la de origen; `mark` va sobre el codo. */
export function knightArrowSvg(uci: string, orientation: 'white' | 'black', { color, lineWidth, hilite, dashed }: ArrowStyle, mark = ''): string {
  const { corner, end } = knightPath(uci, orientation)
  const w = (lineWidth * 100) / 64
  const [cx, cy] = corner.map((v) => 50 + v * 100)
  // Dirección del tramo corto; la punta se queda un poco antes del centro del destino, como en las rectas.
  const ux = end[0] - corner[0]
  const uy = end[1] - corner[1]
  const tip = 100 - 15 + w
  const base = tip - w * 3
  const p = (along: number, side = 0) => `${+(cx + ux * along - uy * side).toFixed(1)} ${+(cy + uy * along + ux * side).toFixed(1)}`
  const line = `M50 50L${cx} ${cy}L${p(base + w * 0.5)}`
  const head = `M${p(base, w * 2)}L${p(tip)}L${p(base, -w * 2)}Z`
  const stroke = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
  const halo = hilite ? `<path d="${line}" ${stroke} stroke="#fff" stroke-width="${w + 5}"/><path d="${head}" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>` : ''
  const dash = dashed ? ` stroke-dasharray="${w} ${w * 1.8}"` : ''
  return (
    `<g class="knight-arrow" opacity="0.6">${halo}<path d="${line}" ${stroke} stroke="${color}" stroke-width="${w}"${dash}/><path d="${head}" fill="${color}"/></g>` +
    (mark && `<g transform="translate(${cx - 50} ${cy - 50})">${mark}</g>`)
  )
}
