// Agregación de partidas humanas para las estadísticas de apertura (NEW-015). Lógica pura, con tests.
// La usa scripts/build-explorer.ts; los datos salen en public/data/explorer/n<nivel>.json.

/** Franja de rating (media de los dos jugadores, Lichess) de cada nivel de Jaque. Se solapan a propósito. */
export const BANDS: Record<number, [number, number]> = {
  1: [600, 1300],
  2: [1000, 1500],
  3: [1300, 1800],
  4: [1600, 2100],
  5: [1900, 2600],
}

/** Ritmos que cuentan (los mismos que el explorador de Lichess por defecto, sin bala). */
const SPEEDS = /\b(Blitz|Rapid|Classical)\b/

/** Niveles cuya franja contiene la partida (por evento y ratings); vacío si no cuenta. */
export function gameLevels(event: string, whiteElo: number, blackElo: number): number[] {
  if (!SPEEDS.test(event) || !(whiteElo > 0) || !(blackElo > 0)) return []
  const avg = (whiteElo + blackElo) / 2
  return Object.entries(BANDS)
    .filter(([, [lo, hi]]) => avg >= lo && avg < hi)
    .map(([l]) => Number(l))
}

/** SAN sin jaques ni anotaciones, para comparar jugadas de fuentes distintas. */
export const normSan = (san: string) => san.replace(/[+#!?]/g, '')

/** Las primeras `max` jugadas SAN (normalizadas) del texto de movimientos de una partida PGN de Lichess (`truncated`: cortado). */
export function parseMovetext(text: string, max: number, truncated = false): string[] {
  const out: string[] = []
  // Un texto cortado puede acabar a media jugada o a medio comentario: lo que va tras el último espacio no vale.
  const cut = truncated ? text.slice(0, text.lastIndexOf(' ')) : text
  const clean = cut.replace(/\{[^}]*\}/g, ' ').replace(/\{[^}]*$/, ' ')
  for (const tok of clean.split(/\s+/)) {
    if (out.length >= max) break
    if (!tok || /^\d+\.+$/.test(tok) || /^\$\d+$/.test(tok) || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(tok)) continue
    out.push(normSan(tok.replace(/^\d+\.+/, '')))
  }
  return out
}

/** Contador de una jugada: partidas, victorias blancas y tablas (las negras ganan el resto). */
export type MoveCount = { n: number; w: number; d: number; child?: Node }
export type Node = { rep: boolean; moves: Map<string, MoveCount> }

export const newNode = (rep: boolean): Node => ({ rep, moves: new Map() })

/** Marca en el árbol las posiciones de una línea de repertorio (SAN normalizada). */
export function addLine(root: Node, sans: string[]) {
  let node = root
  for (const s of sans) {
    let m = node.moves.get(s)
    if (!m) node.moves.set(s, (m = { n: 0, w: 0, d: 0 }))
    if (!m.child) m.child = newNode(true)
    m.child.rep = true
    node = m.child
  }
}

/**
 * Cuenta una partida: recorre el árbol mientras siga el repertorio y apunta también la jugada siguiente a
 * cada salida (un nivel más: así hay datos de los huecos, que son respuestas fuera de tu repertorio).
 * `result`: 1 gana blancas, 0.5 tablas, 0 gana negras.
 */
export function countGame(root: Node, sans: string[], result: number) {
  let node: Node | undefined = root
  for (const s of sans) {
    if (!node) return
    let m = node.moves.get(s)
    if (!m) node.moves.set(s, (m = { n: 0, w: 0, d: 0 }))
    m.n++
    if (result === 1) m.w++
    else if (result === 0.5) m.d++
    if (!node.rep) return
    if (!m.child) m.child = newNode(false)
    node = m.child
  }
}

/** Jugada en el JSON: [san, partidas, victorias blancas, tablas]. */
export type MoveTuple = [string, number, number, number]

/**
 * Jugadas que se guardan de una posición: las más jugadas (hasta `top`, con al menos el 1 % y `minN`
 * partidas) y siempre las del repertorio que lleguen a `minN`. Ordenadas por partidas.
 */
export function pickMoves(node: Node, top = 6, minN = 3): MoveTuple[] {
  const all = [...node.moves].filter(([, m]) => m.n > 0)
  const total = all.reduce((a, [, m]) => a + m.n, 0)
  const sorted = all.sort((a, b) => b[1].n - a[1].n)
  const keep = sorted.filter(([, m], i) => m.n >= minN && ((i < top && m.n >= total * 0.01) || m.child?.rep))
  return keep.map(([san, m]) => [san, m.n, m.w, m.d])
}

/** Total de partidas que pasan por una posición. */
export const nodeTotal = (node: Node) => [...node.moves.values()].reduce((a, m) => a + m.n, 0)
