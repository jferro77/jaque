import { useEffect, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import EvalPanel from './EvalPanel'
import Icon from '../../ui/Icon'
import { gameStatus, moveToUci, playUci, turnColor, type Color } from '../../lib/chess'
import { decimal } from '../../lib/format'
import { navArrow } from '../../lib/keys'
import { localSan } from '../../lib/openings'
import { winProb, type Score } from '../../lib/review'
import { t } from '../../i18n'
import { GlyphTile } from '../../ui/kit'

const START = new Chess().fen()

interface Position {
  fen: string
  uci?: string
  san?: string
}

/** Lee un FEN o un PGN pegado; devuelve las posiciones o null si no se entiende. */
function parsePosition(text: string): Position[] | null {
  const input = text.trim()
  if (!input) return null
  try {
    return [{ fen: new Chess(input).fen() }]
  } catch {
    // No es un FEN: se prueba como PGN.
  }
  try {
    const game = new Chess()
    game.loadPgn(input)
    const moves = game.history({ verbose: true })
    if (!moves.length) return null
    return [{ fen: moves[0].before }, ...moves.map((m) => ({ fen: m.after, uci: moveToUci(m), san: m.san }))]
  } catch {
    return null
  }
}

/** Barra vertical: cuánto del tablero es de las blancas según el motor. */
function EvalBar({ score, flip }: { score: Score | null; flip: boolean }) {
  const white = score ? (score.mate === 0 ? 0.5 : winProb(score)) : 0.5
  const text = !score ? '…' : score.mate !== undefined ? `M${Math.abs(score.mate)}` : decimal(Math.abs((score.cp ?? 0) / 100))
  const whiteAhead = white >= 0.5
  return (
    <div
      className={`relative flex w-7 shrink-0 overflow-hidden rounded-lg bg-[#2b2e3b] ring-1 ring-gray-600 ${flip ? 'flex-col' : 'flex-col-reverse'}`}
      role="img"
      aria-label={score ? (whiteAhead ? t('Ventaja de las blancas: {score}', { score: text }) : t('Ventaja de las negras: {score}', { score: text })) : t('Sin evaluación')}
    >
      <div className="bg-[#f5f6fa] transition-[height] duration-500" style={{ height: `${white * 100}%` }} />
      <span className={`absolute inset-x-0 text-center text-xs font-bold tabular-nums ${whiteAhead !== flip ? 'bottom-1' : 'top-1'} ${whiteAhead ? 'text-[#161927]' : 'text-[#f5f6fa]'}`}>
        {text}
      </span>
    </div>
  )
}

/** Tablero libre con jugadas legales, análisis de Stockfish, lista de jugadas y carga de FEN o PGN. */
export default function AnalysisPage({ onPlay }: { onPlay?: (fen: string, color: Color) => void }) {
  const [history, setHistory] = useState<Position[]>([{ fen: START }])
  const [at, setAt] = useState(0)
  const [flip, setFlip] = useState(false)
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  const [engineOn, setEngineOn] = useState(true)
  const [score, setScore] = useState<Score | null>(null)
  const cur = history[at]
  const go = (n: number) => setAt(Math.max(0, Math.min(history.length - 1, n)))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = navArrow(e)
      if (d) setAt((n) => Math.max(0, Math.min(history.length - 1, n + d)))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [history.length])

  function onMove(uci: string) {
    const chess = new Chess(cur.fen)
    const m = playUci(chess, uci)
    if (!m) return
    // Jugar desde el medio empieza una línea nueva a partir de ahí.
    setHistory([...history.slice(0, at + 1), { fen: chess.fen(), uci, san: m.san }])
    setAt(at + 1)
  }

  // Numeración según quién empieza (un FEN o PGN puede empezar con las negras).
  const [, turn, , , , full] = history[0].fen.split(' ')
  const number = (i: number) => {
    const ply = i - 1 + (turn === 'b' ? 1 : 0)
    const n = Number(full) + Math.floor(ply / 2)
    return ply % 2 === 0 ? `${n}.` : i === 1 ? `${n}…` : ''
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <GlyphTile icon="analysis" color="var(--color-analysis)" size={48} />
        <h1 className="page-title">{t('Análisis')}</h1>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
        <div className="space-y-2 md:w-[clamp(300px,calc(100dvh-245px),min(560px,55vw))]">
          <div className="flex gap-2">
            {engineOn && <EvalBar score={score} flip={flip} />}
            <div className="min-w-0 flex-1">
              <Board fen={cur.fen} orientation={flip ? 'black' : 'white'} movable="both" lastMove={cur.uci} onMove={onMove} />
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn flex-1 px-1" onClick={() => go(0)} disabled={at === 0} aria-label={t('Primera posición')}><Icon name="first" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => go(at - 1)} disabled={at === 0} aria-label={t('Jugada anterior')}><Icon name="prev" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => go(at + 1)} disabled={at === history.length - 1} aria-label={t('Jugada siguiente')}><Icon name="next" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => go(history.length - 1)} disabled={at === history.length - 1} aria-label={t('Última posición')}><Icon name="last" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => setFlip(!flip)} aria-label={t('Girar el tablero')}><Icon name="refresh" size={20} /></button>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              className="btn"
              onClick={() => {
                setHistory([{ fen: START }])
                setAt(0)
              }}
            >
              {t('Reiniciar')}
            </button>
            <button className="btn" aria-pressed={engineOn} onClick={() => setEngineOn(!engineOn)}>
              {engineOn ? t('Apagar motor') : t('Encender motor')}
            </button>
            {onPlay && !gameStatus(cur.fen).over && (
              <button className="btn btn-primary" onClick={() => onPlay(cur.fen, turnColor(new Chess(cur.fen)))}>
                <Icon name="play" size={18} /> {t('Juega esta posición')}
              </button>
            )}
          </div>
          {engineOn && <EvalPanel fen={cur.fen} onScore={setScore} />}
          <ol className="flex max-h-44 flex-wrap content-start items-center gap-x-1 gap-y-0.5 overflow-y-auto rounded-[12px] bg-gray-800 p-2 text-sm" aria-label={t('Jugadas')}>
            {history.length === 1 && <li className="px-1 text-gray-400">{t('Mueve una pieza para empezar.')}</li>}
            {history.slice(1).map((h, k) => (
              <li key={k} className="flex items-center gap-1">
                {number(k + 1) && <span className="text-gray-400">{number(k + 1)}</span>}
                <button className={`rounded-lg px-1.5 py-0.5 font-semibold ${at === k + 1 ? 'bg-gray-600' : 'hover:bg-gray-700'}`} aria-current={at === k + 1 ? 'step' : undefined} onClick={() => go(k + 1)}>
                  {localSan(h.san!)}
                </button>
              </li>
            ))}
          </ol>
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault()
              const positions = parsePosition(input)
              setError(!positions)
              if (!positions) return
              setHistory(positions)
              setAt(positions.length - 1)
              setInput('')
            }}
          >
            <textarea className="input w-full font-mono text-sm" rows={3} aria-label={t('Pegar PGN o FEN')} placeholder={t('Pega aquí un PGN o un FEN…')} value={input} onChange={(e) => setInput(e.target.value)} />
            <button className="btn" disabled={!input.trim()}>
              {t('Cargar')}
            </button>
            {error && <p className="text-sm text-coral" role="alert">{t('No se ha podido leer: revisa que sea un PGN o un FEN válido.')}</p>}
          </form>
        </div>
      </div>
    </div>
  )
}
