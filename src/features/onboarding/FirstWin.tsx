import { useRef, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import { t } from '../../i18n'
import { playUci } from '../../lib/chess'
import { XP } from '../../lib/xp'
import Board from '../board/Board'
import Coach from '../../ui/Coach'
import { COACHES, setCoach, useCoach } from '../../ui/coachPrefs'
import { GameButton, StarBadge, XpCounter } from '../../ui/game'
import { confetti, flyXp, juice } from '../../ui/juice'
import { award } from '../gamification/store'

/*
 * Diversión F8 · Primera victoria en menos de un minuto: nada más pulsar «Empezar», un mate en 1 muy fácil
 * (mate del pasillo). Al acertar: estrella, XP de verdad, confeti y elegir entrenador. Fallar no cuesta nada:
 * el entrenador da una pista y se vuelve a intentar.
 */

const FIRST_WIN_FEN = '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'
const DONE_KEY = 'jaque:first-win'

export default function FirstWin({ onNext }: { onNext: () => void }) {
  const [won, setWon] = useState(() => localStorage.getItem(DONE_KEY) === '1')
  const [tries, setTries] = useState(0)
  const [fen, setFen] = useState(FIRST_WIN_FEN)
  const [last, setLast] = useState<string>()
  const coach = useCoach()
  const root = useRef<HTMLDivElement>(null)

  function onMove(uci: string) {
    const c = new Chess(fen)
    if (!playUci(c, uci)) return
    if (c.isCheckmate()) {
      setFen(c.fen())
      setLast(uci)
      setWon(true)
      juice('star', { el: root.current })
      void confetti('big', root.current)
      if (localStorage.getItem(DONE_KEY) !== '1') {
        localStorage.setItem(DONE_KEY, '1')
        void award('puzzle', XP.puzzleSolved, 'onboarding:first-win')
        flyXp(root.current, XP.puzzleSolved)
      }
      return
    }
    juice('wrong', { el: root.current })
    setTries((n) => n + 1)
    // La posición vuelve a empezar: sin castigo.
    setFen(FIRST_WIN_FEN)
    setLast(undefined)
  }

  return (
    <div ref={root} className="space-y-5" data-testid="first-win">
      <div className="flex items-center gap-4">
        <Coach mood={won ? 'celebra' : tries ? 'pista' : 'anima'} size={72} key={won ? 'won' : tries} className="animate-pop" />
        <div className="min-w-0 space-y-1">
          <h1 tabIndex={-1} className="page-title outline-none">
            {won ? t('¡Jaque mate! Primera victoria') : t('Tu primer reto: mate en 1')}
          </h1>
          <p className="text-gray-300">
            {won
              ? t('Así se aprende aquí: jugando. Elige quién te acompaña.')
              : tries === 0
                ? t('Juegan las blancas. ¿Encuentras el jaque mate?')
                : tries === 1
                  ? t('Casi. Pista: el rey negro no puede salir de detrás de sus peones.')
                  : t('Pista: sube la torre hasta la última fila.')}
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[min(420px,52dvh)]">
        <Board
          fen={fen}
          orientation="white"
          movable={won ? 'none' : 'white'}
          lastMove={last}
          onMove={onMove}
          highlights={!won && tries >= 1 ? ['a1'] : undefined}
          arrows={!won && tries >= 2 ? ['a1a8'] : undefined}
        />
      </div>

      {won && (
        <div className="space-y-5 animate-rise">
          <div className="flex items-center justify-center gap-5">
            <StarBadge stars={tries === 0 ? 3 : tries === 1 ? 2 : 1} size={40} animate />
            <span className="text-3xl">
              <XpCounter value={XP.puzzleSolved} />
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t('Entrenador')}>
            {COACHES.map((id) => (
              <button
                key={id}
                role="radio"
                aria-checked={coach === id}
                className={`flex flex-col items-center gap-1 rounded-[14px] border-2 p-2 text-sm font-bold capitalize ${coach === id ? 'border-brand bg-brand-soft' : 'border-gray-700'}`}
                onClick={() => {
                  setCoach(id)
                  juice('tap')
                }}
              >
                <Coach who={id} mood={coach === id ? 'celebra' : 'explica'} size={68} />
                {id}
              </button>
            ))}
          </div>
          <GameButton icon="star" className="w-full" onClick={onNext}>
            {t('Seguir')}
          </GameButton>
        </div>
      )}
    </div>
  )
}
