import { useState } from 'react'
import { Chess } from '../../../lib/chessjs'
import BotGame, { type GameResult, type JudgeInput } from '../../play/BotGame'
import { FULL_STRENGTH } from '../../../lib/bot'
import { criticalPly, judgePractice, type PracticeReason } from '../../../lib/practice'
import { explainWrong } from '../../../lib/whyWrong'
import { localSan } from '../../../lib/openings'
import { moveToUci } from '../../../lib/chess'
import { buzz } from '../../../lib/haptics'
import type { PlayStep } from '../../../content/schema'
import { CoachSays, GlyphTile } from '../../../ui/kit'
import Icon from '../../../ui/Icon'
import { GlossText } from '../../glossary/Glossary'
import { CoachText } from '../visual'
import { GOAL_ICON, goalLabel, reasonText } from '../practiceLook'
import { t } from '../../../i18n'

const COLOR = 'var(--color-endgames)'

interface Attempt {
  n: number
  fen: string
  /** Jugadas del alumno ya hechas antes de este intento (cuentan para `maxMoves`). */
  used: number
}

interface Failure {
  reason: PracticeReason
  /** Posición desde la que reintentar (alumno al turno) y la jugada que falló ahí. */
  retry: Attempt
  san?: string
  why?: string
}

/**
 * Paso «play» (NEW-002): juegas la posición contra el motor a fuerza completa hasta cumplir el objetivo.
 * Si fallas, el entrenador dice qué pasó y en qué jugada, y puedes reintentar desde esa posición.
 * `onResult(true)` si se supera al primer intento y sin pista.
 */
export default function Play({
  step,
  onDone,
  onResult,
  footer,
  allowSkip = true,
  onFail,
  winAt,
}: {
  step: PlayStep
  onDone: () => void
  onResult: (firstTry: boolean) => void
  /** Cada intento fallido (para el repaso: NEW-003 lo califica «Otra vez»). */
  onFail?: () => void
  /** Ventaja tras tu jugada que ya cuenta como ganada (objetivo `win`; ver `PracticeState.winAt`). */
  winAt?: number
  footer: React.ReactNode
  /** Tras dos fallos, permite seguir sin superarla (en la lección). */
  allowSkip?: boolean
}) {
  const [attempt, setAttempt] = useState<Attempt>({ n: 1, fen: step.fen, used: 0 })
  const [failure, setFailure] = useState<Failure | null>(null)
  const [won, setWon] = useState<PracticeReason | null>(null)
  const [moves, setMoves] = useState(0)
  const [skipped, setSkipped] = useState(false)
  const max = step.maxMoves !== undefined ? step.maxMoves - attempt.used : undefined
  const left = max !== undefined ? Math.max(0, max - Math.ceil(moves / 2)) : undefined

  const judge = (g: JudgeInput) => {
    const end = judgePractice({ goal: step.goal, side: step.side, maxMoves: max, winAt, ...g })
    return end ? { outcome: end.ok ? ('win' as const) : ('loss' as const), termination: end.reason } : null
  }

  function onEnd(r: GameResult) {
    const reason = r.termination as PracticeReason
    if (r.outcome === 'win') {
      setWon(reason)
      buzz()
      onResult(attempt.n === 1 && !r.practice)
      onDone()
      return
    }
    onFail?.()
    // Posiciones del intento y jugada crítica (la primera tras la que el motor ya no ve el objetivo).
    const c = new Chess(attempt.fen)
    const fens = [attempt.fen]
    const ucis: string[] = []
    for (const s of r.moves) {
      ucis.push(moveToUci(c.move(s)))
      fens.push(c.fen())
    }
    const mine = (i: number) => fens[i].split(' ')[1] === step.fen.split(' ')[1]
    const found = criticalPly({ goal: step.goal, side: step.side, maxMoves: max, fens, sans: r.moves, evals: r.evals })
    let k = found
    // Ahogado, pieza nueva perdida…: el fallo es tu última jugada (el motivo ya lo explica).
    if (k === null && ['stalemate', 'promoHangs', 'mated', 'insufficient', 'threefold'].includes(reason)) {
      for (let i = r.moves.length - 1; i >= 0; i--)
        if (mine(i)) {
          k = i
          break
        }
    }
    const at = k ?? 0
    const usedBefore = fens.slice(0, at).filter((_, i) => mine(i)).length
    const why = found !== null ? explainWrong({ fen: fens[found], wrong: ucis[found] }).refutation : ''
    setFailure({
      reason,
      retry: { n: attempt.n + 1, fen: fens[at], used: attempt.used + usedBefore },
      san: k !== null ? r.moves[k] : undefined,
      why: why || undefined,
    })
  }

  function retry(a: Attempt) {
    setFailure(null)
    setMoves(0)
    setAttempt(a)
  }

  const fromStart = { n: attempt.n + 1, fen: step.fen, used: 0 }
  const renderEnd = () => {
    if (won) {
      const r = reasonText(won)
      return (
        <div className="relative space-y-3">
          <span className="success-burst" aria-hidden="true" />
          <CoachSays mood="celebra" tone="ok" title={t('¡Práctica superada!')} size={64}>
            <p className="font-semibold">{r.title}</p>
            <p>
              <GlossText text={step.success} />
            </p>
          </CoachSays>
        </div>
      )
    }
    if (!failure) return null
    const r = reasonText(failure.reason, step.maxMoves)
    const critical = failure.retry.fen !== step.fen
    return (
      <div className="space-y-3">
        <CoachSays mood="corrige" tone="bad" title={r.title} size={64}>
          {r.detail && <p>{r.detail}</p>}
          {failure.san && (
            <p className="flex flex-wrap items-center gap-2">
              {t('El fallo:')}
              <span className="rounded-full bg-coral px-2.5 py-0.5 font-display font-bold text-[#14121f]">{localSan(failure.san)}</span>
            </p>
          )}
          {failure.why && <p className="text-sm">{failure.why}</p>}
        </CoachSays>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button className="btn btn-primary min-h-12 flex-1 gap-2 rounded-full text-base" autoFocus onClick={() => retry(failure.retry)}>
            <Icon name="refresh" size={18} />
            {critical ? t('Reintentar desde el fallo') : t('Reintentar')}
          </button>
          {critical && (
            <button className="btn min-h-12 flex-1 rounded-full" onClick={() => retry(fromStart)}>
              {t('Desde el principio')}
            </button>
          )}
        </div>
        {allowSkip && attempt.n >= 2 && !skipped && (
          <button
            className="btn btn-ghost w-full"
            onClick={() => {
              setSkipped(true)
              onDone()
            }}
          >
            {t('Seguir sin superarla')}
          </button>
        )}
      </div>
    )
  }

  return (
    <BotGame
      key={attempt.n}
      startFen={attempt.fen}
      color={step.side}
      bot={FULL_STRENGTH}
      botSub={t('Fuerza máxima')}
      aids={{ warn: false, hint: true, undo: false }}
      drawOffer={false}
      judge={judge}
      renderEnd={renderEnd}
      onProgress={(m) => setMoves(m.length)}
      onEnd={onEnd}
      before={
        <>
          <div className="flex items-center gap-3 rounded-[18px] p-3" style={{ background: `color-mix(in srgb, ${COLOR} 14%, transparent)` }} data-testid="practice-goal">
            <GlyphTile icon={GOAL_ICON[step.goal]} color={COLOR} size={48} />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="eyebrow">{attempt.n > 1 ? t('Intento {n}', { n: attempt.n }) : t('Práctica')}</p>
              <p className="font-display text-xl font-bold">{goalLabel(step.goal, step.maxMoves)}</p>
            </div>
            {left !== undefined && (
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gray-900 text-center leading-none" aria-label={t('Te quedan {n} jugadas', { n: left })}>
                <span>
                  <span className={`figure block text-2xl tabular-nums ${left <= 2 ? 'text-coral' : ''}`}>{left}</span>
                  <span className="text-xs font-bold uppercase text-gray-400">{t('jug.')}</span>
                </span>
              </div>
            )}
          </div>
          {attempt.n === 1 && !won && !failure && <CoachText text={step.text} tone="question" />}
        </>
      }
      after={footer}
    />
  )
}
