import Icon from '../../ui/Icon'
import { useEffect, useMemo, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import { playUci } from '../../lib/chess'
import { explainWrong, type WrongExplanation } from '../../lib/whyWrong'
import { getEngine } from './engine'
import { t } from '../../i18n'

/** Profundidad corta: la respuesta tiene que llegar en un segundo o dos, incluso en el móvil. */
const DEPTH = 10
const TIMEOUT_MS = 4000

export interface WrongMove {
  fen: string
  wrong: string
  /** Línea buena desde `fen` (UCI). Sin ella no se explica la idea. */
  correct?: string[]
}

/**
 * Explicación de por qué falla la jugada (A-03): primero lo que se ve sin motor y, en cuanto Stockfish
 * responde, la refutación concreta. `showIdea` = false para no destapar la solución mientras se sigue intentando.
 */
function useWhyWrong(move: WrongMove | null): WrongExplanation | null {
  const key = move ? `${move.fen}|${move.wrong}|${move.correct?.join(' ') ?? ''}` : ''
  // Lo que se ve sin motor, al momento; la refutación del motor llega después.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const base = useMemo(() => (move ? explainWrong(move) : null), [key])
  const [deep, setDeep] = useState<{ key: string; e: WrongExplanation } | null>(null)
  useEffect(() => {
    if (!move) return
    let live = true
    const after = new Chess(move.fen)
    if (!playUci(after, move.wrong) || after.isGameOver()) return
    const timer = new Promise<null>((r) => setTimeout(() => r(null), TIMEOUT_MS))
    Promise.race([getEngine().lines(after.fen(), DEPTH, 1), timer])
      .then((ev) => {
        const reply = ev?.lines[0]
        if (live && reply?.pv.length) setDeep({ key, e: explainWrong({ ...move, reply }) })
      })
      .catch(() => {}) // sin motor se queda la explicación básica
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return deep && deep.key === key ? deep.e : base
}

export default function WhyWrong({ move, showIdea = true }: { move: WrongMove | null; showIdea?: boolean }) {
  const e = useWhyWrong(move)
  if (!e || (!e.refutation && !(showIdea && e.idea))) return null
  return (
    <div role="status" className="animate-rise space-y-1 rounded-[14px] bg-coral-soft p-3 text-sm text-gray-100">
      {e.refutation && (
        <p>
          <span className="font-bold text-coral">{t('¿Por qué no?')} </span>
          {e.refutation}
        </p>
      )}
      {showIdea && e.idea && (
        <p className="flex items-start gap-1.5">
          <Icon name="bulb" size={16} className="mt-0.5 shrink-0 text-brand" />
          <span>{e.idea}</span>
        </p>
      )}
    </div>
  )
}
