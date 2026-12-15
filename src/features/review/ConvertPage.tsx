import { useRef, useState } from 'react'
import { gradeCard } from '../../lib/db'
import { Rating } from '../../lib/srs'
import { spotStatus, type ConvertSpot } from '../../lib/convert'
import { XP } from '../../lib/xp'
import { decimal } from '../../lib/format'
import type { PlayStep } from '../../content/schema'
import MiniBoard from '../board/MiniBoard'
import Play from '../lessons/steps/PlayStep'
import { award } from '../gamification/store'
import Icon from '../../ui/Icon'
import Notice from '../../ui/Notice'
import { CoachSays, GlyphTile } from '../../ui/kit'
import { CONVERT_COLOR, useConvertSpots } from './convertSpots'
import { t } from '../../i18n'


/** Ventaja con la que basta: un rival que ya no se recupera (≈ una pieza más que al empezar, o mate a la vista). */
const winAtFor = (s: Pick<ConvertSpot, 'score' | 'mate'>) => (s.mate !== undefined ? undefined : Math.max(1000, s.score + 500))

/** «+3,5» o «M3» desde el usuario. */
const advantageText = (s: Pick<ConvertSpot, 'score' | 'mate'>) => (s.mate !== undefined ? `M${s.mate}` : `+${decimal(s.score / 100)}`)

interface Nav {
  onOpen: (spotId: string) => void
  onExit: () => void
  onOpenGame: (gameId: string, ply?: number) => void
}

/** «Remata tu ventaja» (NEW-003): lista de posiciones ganadas que se escaparon, o una de ellas para jugarla. */
export default function ConvertPage({ spotId, nav }: { spotId?: string; nav: Nav }) {
  const [version, setVersion] = useState(0)
  const st = useConvertSpots(version)
  if (!st) return <section className="card h-40 animate-pulse" aria-busy="true" />
  if (spotId) {
    const spot = st.spots.find((s) => s.id === spotId)
    if (!spot)
      return (
        <Notice title={t('Posición no encontrada')} icon="target" actions={[{ label: t('Volver'), primary: true, onClick: nav.onExit }]}>
          {t('Puede que la partida ya no esté en este dispositivo.')}
        </Notice>
      )
    const k = st.pending.findIndex((s) => s.id === spotId)
    const next = st.pending.find((s, i) => s.id !== spotId && (k < 0 || i > k)) ?? st.pending.find((s) => s.id !== spotId)
    return <ConvertRunner key={spot.id} spot={spot} next={next} nav={nav} onGraded={() => setVersion((v) => v + 1)} />
  }

  const { spots, cards, pending, now } = st
  if (!spots.length)
    return (
      <div className="space-y-4">
        <Header onExit={nav.onExit} />
        <CoachSays mood="explica" title={t('Nada que rematar')} size={64}>
          <p>{t('Aquí saldrán las partidas que ibas ganando y no ganaste.')}</p>
        </CoachSays>
      </div>
    )
  return (
    <div className="space-y-5">
      <Header onExit={nav.onExit} />
      <div
        className="flex items-center gap-3 rounded-[var(--radius-card)] bg-brand-field p-4 text-white"
        style={{ backgroundImage: `radial-gradient(circle at 85% 20%, color-mix(in srgb, ${CONVERT_COLOR} 40%, transparent), transparent 60%)` }}
      >
        <GlyphTile icon="trophy" color={CONVERT_COLOR} size={52} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold leading-tight">{pending.length ? t('Ibas ganando…') : t('¡Todas rematadas!')}</p>
          <p className="text-sm text-white/75">{pending.length ? t('Juégalas otra vez hasta ganar.') : t('Volverán para repasar.')}</p>
        </div>
        <span className="figure text-2xl tabular-nums text-[#c6f432]" aria-label={t('{n} pendientes', { n: pending.length })}>
          {pending.length}
        </span>
      </div>
      {pending[0] && (
        <button className="btn btn-primary min-h-12 w-full gap-2 rounded-full text-base" onClick={() => nav.onOpen(pending[0].id)} data-testid="convert-start">
          <Icon name="play" size={18} />
          {t('Empezar')}
        </button>
      )}
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {spots.map((s) => {
          const status = spotStatus(s, cards, now)
          return (
            <li key={s.id}>
              <button
                className={`card flex h-full w-full items-center gap-3 p-2.5 text-left transition-[background-color,transform] hover:bg-gray-700 active:scale-[0.98] ${status === 'done' ? 'opacity-70' : ''}`}
                onClick={() => nav.onOpen(s.id)}
                data-testid="convert-card"
              >
                <span className="relative">
                  <MiniBoard fen={s.fen} orientation={s.side} size={64} className="rounded-[10px]" />
                  {status !== 'new' && (
                    <span
                      className={`absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full text-gray-900 shadow ${status === 'due' ? 'bg-[#ffd25c]' : 'bg-ok'}`}
                      role="img"
                      aria-label={status === 'due' ? t('Toca repasar') : t('Rematada')}
                    >
                      {status === 'due' ? <span className="text-sm font-black">↻</span> : <Icon name="check" size={14} />}
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="figure block text-xl leading-tight" style={{ color: `color-mix(in srgb, ${CONVERT_COLOR} 70%, var(--color-gray-50))` }}>
                    {advantageText(s)}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-gray-300">
                    {s.result === 'loss' ? t('Perdiste contra {name}', { name: s.opponent }) : t('Tablas contra {name}', { name: s.opponent })}
                  </span>
                </span>
                <Icon name="play" size={18} />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Header({ onExit }: { onExit: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <button className="btn btn-ghost -ml-2 px-2" onClick={onExit} aria-label={t('Volver al informe')}>
        <Icon name="back" />
      </button>
      <h1 className="text-2xl">{t('Remata tu ventaja')}</h1>
    </div>
  )
}

function ConvertRunner({ spot, next, nav, onGraded }: { spot: ConvertSpot; next?: ConvertSpot; nav: Nav; onGraded: () => void }) {
  const [done, setDone] = useState(false)
  const failed = useRef(false)
  const step: PlayStep = {
    type: 'play',
    fen: spot.fen,
    goal: 'win',
    side: spot.side,
    text:
      spot.mate !== undefined
        ? t('Contra {name} tenías mate en {n}. Esta vez, remátala.', { name: spot.opponent, n: spot.mate })
        : t('Contra {name} ibas {adv}. Esta vez, remátala.', { name: spot.opponent, adv: advantageText(spot) }),
    success: t('Ventaja convertida.'),
  }
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <button className="btn btn-ghost -ml-2 px-2" onClick={nav.onExit} aria-label={t('Volver a la lista')}>
          <Icon name="back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-400">{t('Remata tu ventaja')}</p>
          <h1 className="text-2xl">
            <button className="text-left hover:underline" onClick={() => nav.onOpenGame(spot.gameId, spot.ply)} title={t('Ver la partida')}>
              {t('Contra {name}', { name: spot.opponent })}
            </button>
          </h1>
        </div>
      </div>
      <Play
        step={step}
        allowSkip={false}
        winAt={winAtFor(spot)}
        onDone={() => setDone(true)}
        onFail={() => {
          if (failed.current) return
          failed.current = true
          void gradeCard('convert', spot.id, spot.gameId, Rating.Again).catch(() => {})
        }}
        onResult={(first) => {
          void gradeCard('convert', spot.id, spot.gameId, first ? Rating.Good : Rating.Hard)
            .then(() => award('mistake', XP.mistakeSolved, `${spot.id}:ok`))
            .catch(() => {})
        }}
        footer={
          done && (
            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              {next && (
                <button
                  className="btn btn-primary min-h-12 flex-1 gap-1.5 rounded-full text-base animate-pop"
                  onClick={() => {
                    onGraded()
                    nav.onOpen(next.id)
                  }}
                >
                  {t('Siguiente')} <Icon name="arrow" size={18} />
                </button>
              )}
              <button className={`btn min-h-12 flex-1 rounded-full ${next ? '' : 'btn-primary'}`} onClick={nav.onExit}>
                {t('Volver a la lista')}
              </button>
            </div>
          )
        }
      />
    </div>
  )
}
