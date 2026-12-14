import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import { drawText, gameStatus, isValidFen, playUci, type Color } from '../../lib/chess'
import Notice from '../../ui/Notice'
import { getEngine } from '../engine/engine'
import { t } from '../../i18n'

/** Nivel de habilidad de Stockfish (0–20) que imita a un rival de cada nivel de la app. */
const SKILL_BY_LEVEL: Record<number, number> = { 1: 0, 2: 3, 3: 6, 4: 10, 5: 15 }

/**
 * Practica una posición de tus partidas contra el motor con fuerza limitada a tu nivel
 * (idea de Maia/Noctie: un rival humano de tu nivel; aquí, Stockfish con habilidad reducida).
 */
export default function PlayVsEngine(props: Props) {
  if (!isValidFen(props.fen))
    return (
      <Notice title={t('Esta posición no es válida')} icon="games" actions={[{ label: t('Ir a Partidas'), primary: true, onClick: props.onBack }]}>
        {t('Puede que el enlace esté incompleto o mal copiado.')}
      </Notice>
    )
  return <Game {...props} />
}

interface Props {
  fen: string
  color: Color
  level: number
  onBack: () => void
}

function Game({ fen, color, level, onBack }: Props) {
  const [pos, setPos] = useState(fen)
  // FEN de la partida hasta aquí: un FEN suelto no sabe de repeticiones.
  const [history, setHistory] = useState<string[]>([fen])
  const [last, setLast] = useState<string>()
  const [thinking, setThinking] = useState(false)
  const [, setTick] = useState(0)
  const alive = useRef(true)
  const skill = SKILL_BY_LEVEL[level] ?? 6

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      getEngine().stop()
    }
  }, [])

  function advance(f: string) {
    setHistory((h) => [...h, f])
    setPos(f)
  }

  async function engineMove(f: string) {
    const c = new Chess(f)
    if (gameStatus(f, history).over) return
    setThinking(true)
    const uci = await getEngine().play(f, skill)
    if (!alive.current) return
    setThinking(false)
    if (uci && playUci(c, uci)) {
      advance(c.fen())
      setLast(uci)
    }
  }

  function reset() {
    setHistory([fen])
    setPos(fen)
    setLast(undefined)
    const turn = new Chess(fen).turn() === 'w' ? 'white' : 'black'
    if (turn !== color) engineMove(fen)
  }

  // Al entrar, si le toca al rival, mueve él (el resto del estado ya es el inicial).
  useEffect(() => {
    const turn = new Chess(fen).turn() === 'w' ? 'white' : 'black'
    if (turn !== color) void Promise.resolve().then(() => engineMove(fen))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function onMove(uci: string) {
    const c = new Chess(pos)
    if (!playUci(c, uci)) return setTick((t) => t + 1)
    advance(c.fen())
    setLast(uci)
    engineMove(c.fen())
  }

  const end = gameStatus(pos, history)
  const status = end.over
    ? end.reason === 'checkmate'
      ? end.winner === color
        ? t('¡Jaque mate! Has ganado.')
        : t('Te han dado mate.')
      : drawText(end.reason)
    : thinking
        ? t('El rival piensa…')
        : t('Tu turno.')
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,520px)_1fr]">
      <Board fen={pos} orientation={color} movable={thinking || end.over ? 'none' : color} lastMove={last} onMove={onMove} />
      <div className="space-y-3">
        <div className="card">
          <p className="font-semibold">{t('Practica contra un rival de tu nivel')}</p>
          <p className="text-sm text-gray-300">{t('Stockfish con habilidad {skill}/20. Juega la posición de tu partida hasta el final.', { skill })}</p>
          <p className="mt-2">{status}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn" disabled={thinking} onClick={reset}>
            {t('Reiniciar')}
          </button>
          <button className="btn" onClick={onBack}>{t('Volver')}</button>
        </div>
      </div>
    </div>
  )
}
