import { useEffect, useState } from 'react'
import { Chess } from 'chess.js'
import { uciLineToSan } from '../../lib/chess'
import { sanToSpanish } from '../../lib/openings'
import { formatEval, whitePov, type EngineInfo } from '../../lib/uci'
import type { Score } from '../../lib/review'
import { getEngine } from './engine'

/** Evaluación de Stockfish de la posición (punto de vista de las blancas) y mejor línea. */
export default function EvalPanel({ fen, depth = 18, onScore }: { fen: string; depth?: number; onScore?: (score: Score | null) => void }) {
  const [info, setInfo] = useState<EngineInfo | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    let alive = true
    setInfo(null)
    setDone(false)
    const chess = new Chess(fen)
    if (chess.isGameOver()) {
      setDone(true)
      return
    }
    const engine = getEngine()
    engine
      .analyse(fen, { depth }, (i) => {
        if (alive && i.multipv === 1) setInfo(i)
      })
      .then(() => alive && setDone(true))
    return () => {
      alive = false
      engine.stop()
    }
  }, [fen, depth])

  // La evaluación (desde las blancas) para la barra que acompaña al tablero.
  useEffect(() => {
    onScore?.(info ? whitePov(info, fen.split(' ')[1] as 'w' | 'b') : null)
    // Solo al llegar datos nuevos: al cambiar de posición `info` se vacía antes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info])

  const chess = new Chess(fen)
  if (chess.isCheckmate()) return <p className="text-sm text-gray-300">Jaque mate.</p>
  if (chess.isDraw()) return <p className="text-sm text-gray-300">Tablas.</p>

  const side = fen.split(' ')[1] as 'w' | 'b'
  let line = ''
  if (info) {
    try {
      line = uciLineToSan(fen, info.pv.slice(0, 8)).map(sanToSpanish).join(' ')
    } catch {
      line = ''
    }
  }
  return (
    <div className="card text-sm">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-lg font-bold">{info ? formatEval(whitePov(info, side)) : '…'}</span>
        <span className="text-gray-400">
          Stockfish · prof. {info?.depth ?? 0}
          {done ? '' : ' (calculando)'}
        </span>
      </div>
      {line && <p className="mt-1 font-mono text-gray-300">{line}</p>}
    </div>
  )
}
