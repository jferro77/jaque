import { useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import EvalPanel from './EvalPanel'
import { isValidFen, playUci } from '../../lib/chess'
import { sanToSpanish } from '../../lib/openings'

const START = new Chess().fen()

/** Tablero libre con jugadas legales y análisis de Stockfish. */
export default function AnalysisPage() {
  const [history, setHistory] = useState<{ fen: string; uci?: string; san?: string }[]>([{ fen: START }])
  const [flip, setFlip] = useState(false)
  const [fenInput, setFenInput] = useState('')
  const [engineOn, setEngineOn] = useState(true)
  const cur = history[history.length - 1]

  function onMove(uci: string) {
    const chess = new Chess(cur.fen)
    const m = playUci(chess, uci)
    if (m) setHistory([...history, { fen: chess.fen(), uci, san: m.san }])
  }

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,560px)_1fr]">
      <Board
        fen={cur.fen}
        orientation={flip ? 'black' : 'white'}
        movable="both"
        lastMove={cur.uci}
        onMove={onMove}
      />
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={() => history.length > 1 && setHistory(history.slice(0, -1))}>
            Deshacer
          </button>
          <button className="btn" onClick={() => setHistory([{ fen: START }])}>
            Reiniciar
          </button>
          <button className="btn" onClick={() => setFlip(!flip)}>
            Girar
          </button>
          <button className="btn" onClick={() => setEngineOn(!engineOn)}>
            {engineOn ? 'Apagar motor' : 'Encender motor'}
          </button>
        </div>
        {engineOn && <EvalPanel fen={cur.fen} />}
        <p className="font-mono text-sm text-gray-300">
          {history
            .slice(1)
            .map((h, i) => (i % 2 === 0 ? `${i / 2 + 1}. ` : '') + sanToSpanish(h.san!))
            .join(' ')}
        </p>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (isValidFen(fenInput.trim())) {
              setHistory([{ fen: new Chess(fenInput.trim()).fen() }])
              setFenInput('')
            }
          }}
        >
          <input
            className="input flex-1"
            placeholder="Pegar FEN…"
            value={fenInput}
            onChange={(e) => setFenInput(e.target.value)}
          />
          <button className="btn">Cargar</button>
        </form>
      </div>
    </div>
  )
}
