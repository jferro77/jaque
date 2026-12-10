/** Análisis de la salida UCI de Stockfish (sin efectos: testeable). */

export interface EngineInfo {
  depth: number
  multipv: number
  /** Centipeones desde el punto de vista del bando que mueve. */
  cp?: number
  /** Mate en N (negativo: recibe mate). */
  mate?: number
  pv: string[]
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
        break
      case 'pv':
        info.pv = tok.slice(i + 1)
        i = tok.length
        break
    }
  }
  return info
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
