import { useState } from 'react'
import { t } from '../../i18n'
import { botFor } from '../../lib/bot'
import type { Color } from '../../lib/chess'
import { newSessionId, type SessionResult } from '../../lib/session'
import { checkStart, random960, START_MOVES, startStars, type StartCheck } from '../../lib/start960'
import { XP } from '../../lib/xp'
import { ScreenTitle, StarBadge } from '../../ui/game'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { CoachSays } from '../../ui/kit'
import RichIcon, { type RichIconName } from '../../ui/RichIcon'
import SessionEnd from '../gamification/SessionEnd'
import { award } from '../gamification/store'
import BotGame, { type JudgeInput } from './BotGame'

const newStart = () => ({ ...random960(), color: (Math.random() < 0.5 ? 'white' : 'black') as Color })

/** Lo que se mira al acabar una salida. */
const CHECKS: { id: keyof StartCheck; icon: RichIconName; label: string }[] = [
  { id: 'king', icon: 'castle', label: t('Rey a salvo') },
  { id: 'pieces', icon: 'knight', label: t('Piezas fuera') },
  { id: 'even', icon: 'scales', label: t('Nada regalado') },
]

/** «Salidas de 960»: tus 10 primeras jugadas desde una posición al azar, contra el entrenador. */
export default function Start960({ level, onExit, onPlay }: { level: number; onExit: () => void; onPlay: () => void }) {
  const [start, setStart] = useState(newStart)
  const [check, setCheck] = useState<StartCheck | null>(null)
  const [result, setResult] = useState<SessionResult | null>(null)
  const [show, setShow] = useState(false)
  const again = () => {
    setStart(newStart())
    setCheck(null)
    setResult(null)
    setShow(false)
  }
  const judge = (g: JudgeInput) => {
    const c = checkStart(g, start.color)
    return c && { outcome: startStars(c) >= 2 ? ('win' as const) : ('loss' as const), termination: 'start960' }
  }

  if (show && result)
    return (
      <SessionEnd result={result} primary={{ label: t('Otra salida'), onClick: again }} actions={[{ label: t('Jugar una de 960'), onClick: onPlay }, { label: t('Volver'), onClick: onExit }]}>
        <Checks check={check!} />
      </SessionEnd>
    )
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button className="btn btn-ghost -ml-2 px-2" onClick={onExit} aria-label={t('Volver')}>
          <Icon name="back" />
        </button>
        <ScreenTitle icon="dice" color="var(--color-openings)" title={t('Salidas de 960')} />
      </div>
      <BotGame
        key={`${start.n}${start.color}`}
        startFen={start.fen}
        color={start.color}
        bot={botFor(level)}
        aids={{ warn: false, hint: false, undo: false }}
        drawOffer={false}
        judge={judge}
        before={
          !check && (
            <div className="space-y-3">
              <Checks />
              <CoachSays mood="explica">
                <p>{t('{n} jugadas para sacar tus piezas. Para enrocar, lleva el rey a su torre.', { n: START_MOVES })}</p>
              </CoachSays>
            </div>
          )
        }
        onEnd={(r) => {
          // Rendirse antes de acabar no es una salida jugada.
          if (r.termination !== 'start960') return
          const c = checkStart({ fens: r.fens, sans: r.moves, evals: r.evals }, start.color)!
          const stars = startStars(c)
          const xp = stars === 3 ? XP.practice : XP.practice / 2
          setCheck(c)
          juice(stars === 3 ? 'star' : 'correct')
          void award('practice', xp, `start960:${start.n}`, { oncePerDay: true })
          setResult({ kind: 'practice', total: 3, firstTry: stars, bestCombo: 0, xp, id: newSessionId() })
        }}
        renderEnd={() => (
          <div className="space-y-4" data-testid="start960-end">
            {check && (
              <>
                <div className="flex justify-center">
                  <StarBadge stars={startStars(check)} />
                </div>
                <Checks check={check} />
              </>
            )}
            {result && result.firstTry > 0 ? (
              <button className="btn btn-primary min-h-12 w-full rounded-full text-base" onClick={() => setShow(true)}>
                {t('Ver resultado')} <Icon name="arrow" size={18} />
              </button>
            ) : (
              <button className="btn btn-primary min-h-12 w-full rounded-full text-base" onClick={again}>
                <Icon name="refresh" size={18} /> {t('Otra salida')}
              </button>
            )}
          </div>
        )}
      />
    </div>
  )
}

function Checks({ check }: { check?: StartCheck }) {
  return (
    <ul className="grid grid-cols-3 gap-2">
      {CHECKS.map((c) => {
        const ok = check?.[c.id]
        return (
          <li key={c.id} className="card flex flex-col items-center gap-1.5 !p-2.5 text-center text-sm font-bold leading-tight">
            <RichIcon name={c.icon} color="var(--color-openings)" size={34} muted={ok === false} />
            {c.label}
            {check && (
              <span className={ok ? 'text-ok' : 'text-coral'}>
                <Icon name={ok ? 'check' : 'close'} size={18} label={ok ? t('Conseguido') : t('Esta vez no')} />
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
