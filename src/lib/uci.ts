/** Análisis de la salida UCI de Stockfish (sin efectos: testeable). */

/** ¿Es una posición de 960 con enroques pendientes? Van con la columna de la torre («HAha», ver `chessjs.ts`). */
export const is960Fen = (fen: string): boolean => /[a-h]/i.test(fen.split(' ')[2] ?? '')

export interface EngineInfo {
  depth: number
  multipv: number
  /** Centipeones desde el punto de vista del bando que mueve. */
  cp?: number
  /** Mate en N (negativo: recibe mate). */
  mate?: number
  pv: string[]
  /** Solo una cota (la búsqueda aún no tiene el valor exacto). */
  bound?: true
}

export function parseInfo(line: string): EngineInfo | null {
  if (!line.startsWith('info ') || !line.includes(' pv ')) return null
  const tok = line.split(/\s+/)
  const info: EngineInfo = { depth: 0, multipv: 1, pv: [] }
  for (let i = 1; i < tok.length; i++) {
    switch (tok[i]) {
      case 'depth':
        info.depth = Number(tok[++i])
        break
      case 'multipv':
        info.multipv = Number(tok[++i])
        break
      case 'score':
        if (tok[i + 1] === 'cp') info.cp = Number(tok[i + 2])
        else if (tok[i + 1] === 'mate') info.mate = Number(tok[i + 2])
        i += 2
        if (tok[i + 1] === 'lowerbound' || tok[i + 1] === 'upperbound') info.bound = true
        break
      case 'pv':
        info.pv = tok.slice(i + 1)
        i = tok.length
        break
    }
  }
  return info
}

/**
 * Junta las líneas de una búsqueda y se queda con la última vuelta completa. Si un tope corta la búsqueda, Stockfish
 * mezcla líneas de dos profundidades: restarlas daría una diferencia falsa.
 */
export function lineCollector() {
  let depth = 0
  let current: EngineInfo[] = []
  let last: EngineInfo[] = []
  let expected = 0
  const full = () => expected > 0 && current.filter(Boolean).length >= expected
  return {
    add(info: EngineInfo) {
      if (info.bound || info.depth < depth) return
      if (info.depth > depth) {
        // La primera vuelta dice cuántas líneas hay (menos que las pedidas si hay pocas jugadas legales).
        if (depth && !expected) expected = current.filter(Boolean).length
        if (full()) last = current
        current = []
        depth = info.depth
      }
      current[info.multipv - 1] = info
    },
    result(): { lines: Pick<EngineInfo, 'cp' | 'mate' | 'pv'>[]; depth: number } {
      const best = !last.length || full() ? current : last
      return { lines: best.filter(Boolean).map(({ cp, mate, pv }) => ({ cp, mate, pv })), depth: best.find(Boolean)?.depth ?? 0 }
    },
  }
}

export function parseBestMove(line: string): string | null {
  const m = /^bestmove (\S+)/.exec(line)
  return m && m[1] !== '(none)' ? m[1] : null
}

/** Pasa la evaluación al punto de vista de las blancas. */
export function whitePov(info: Pick<EngineInfo, 'cp' | 'mate'>, sideToMove: 'w' | 'b') {
  const s = sideToMove === 'w' ? 1 : -1
  return { cp: info.cp !== undefined ? info.cp * s : undefined, mate: info.mate !== undefined ? info.mate * s : undefined }
}

/** Texto de evaluación: "+1.3", "-0.4", "#3", "#-2". */
export function formatEval(e: { cp?: number; mate?: number }): string {
  if (e.mate !== undefined) return `#${e.mate}`
  if (e.cp === undefined) return '…'
  const v = e.cp / 100
  return (v > 0 ? '+' : '') + v.toFixed(1)
}
