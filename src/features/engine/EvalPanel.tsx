import { useEffect, useState } from 'react'
import { Chess } from 'chess.js'
import { uciLineToSan } from '../../lib/chess'
import { localSan } from '../../lib/openings'
import { formatEval, whitePov, type EngineInfo } from '../../lib/uci'
import type { Score } from '../../lib/review'
import { getEngine } from './engine'
import { t } from '../../i18n'

/** Evaluación de Stockfish de la posición (punto de vista de las blancas) y mejor línea. */
export default function EvalPanel({ fen, depth = 18, onScore }: { fen: string; depth?: number; onScore?: (score: Score | null) => void }) {
  // El resultado lleva la posición a la que pertenece: al cambiar de posición, el anterior deja de valer solo.
  const key = `${depth} ${fen}`
  const [result, setResult] = useState<{ key: string; info: EngineInfo | null; done: boolean }>({ key: '', info: null, done: false })
  const { info, done } = result.key === key ? result : { info: null, done: false }
  const [failed, setFailed] = useState('')

  useEffect(() => {
    let alive = true
    const key = `${depth} ${fen}`
    if (new Chess(fen).isGameOver()) return
    const engine = getEngine()
    engine
      .analyse(fen, { depth }, (i) => {
        if (alive && i.multipv === 1) setResult({ key, info: i, done: false })
      })
      .then(
        () => alive && setResult((r) => ({ key, info: r.key === key ? r.info : null, done: true })),
        () => alive && setFailed(key),
      )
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
  if (chess.isCheckmate()) return <p className="text-sm text-gray-300">{t('Jaque mate.')}</p>
  if (chess.isDraw()) return <p className="text-sm text-gray-300">{t('Tablas.')}</p>

  if (failed === key) return <p role="alert" className="card text-sm">{t('No se pudo cargar el motor de análisis. Comprueba la conexión e inténtalo de nuevo.')}</p>

  const side = fen.split(' ')[1] as 'w' | 'b'
  let line = ''
  if (info) {
    try {
      line = uciLineToSan(fen, info.pv.slice(0, 8)).map(localSan).join(' ')
    } catch {
      line = ''
    }
  }
  return (
    <div className="card text-sm">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-lg font-bold">{info ? formatEval(whitePov(info, side)) : '…'}</span>
        <span className="text-gray-400">
          Stockfish · {t('prof.')} {info?.depth ?? 0}
          {done ? '' : ' (calculando)'}
        </span>
      </div>
      {line && <p className="mt-1 font-mono text-gray-300">{line}</p>}
    </div>
  )
}
