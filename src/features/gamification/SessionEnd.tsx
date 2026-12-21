import { useEffect, useRef, useState, type ReactNode } from 'react'
import Coach from '../../ui/Coach'
import RichIcon from '../../ui/RichIcon'
import { Chest, GameButton, GlowBar, StarBadge, XpCounter } from '../../ui/game'
import { confetti, juice } from '../../ui/juice'
import type { DailyMission } from '../../lib/missions'
import { MISSION_XP, MISSIONS_ALL_XP } from '../../lib/missions'
import type { SessionKind, SessionResult } from '../../lib/session'
import { finishSession, openSessionChest, type SessionOutcome } from './sessionStore'
import { DAILY_LOOK, dailyShort, dailyTitle } from './missionLook'
import { t } from '../../i18n'

/*
 * Diversión F5 · Pantalla de fin común: lección, bloque de puzzles, repaso y práctica. Estrellas, XP que sube,
 * precisión, combo, racha, objetivo diario, misiones y, si la sesión fue perfecta, un cofre con contenido visible.
 * Lo propio de cada actividad (objetivos de la lección, «repasar lo fallado»…) entra como `children` y `actions`.
 */

const TITLES: Record<SessionKind, (r: SessionResult) => string> = {
  lesson: () => t('¡Lección completada!'),
  puzzles: () => t('¡Bloque terminado!'),
  review: () => t('¡Repaso hecho!'),
  practice: () => t('¡Práctica superada!'),
  defend: () => t('¡Repertorio defendido!'),
  daily: (r) => (r.firstTry > 0 ? t('¡Puzzle del día resuelto!') : t('Hoy no salió. ¡Mañana, otro!')),
  rush: () => t('¡Reto terminado!'),
  mistakes: () => t('¡Errores repasados!'),
}

export interface SessionEndAction {
  label: string
  onClick: () => void
  testId?: string
}

export default function SessionEnd({
  result,
  primary,
  actions = [],
  children,
}: {
  result: SessionResult
  /** Acción principal (botón de juego). */
  primary: SessionEndAction
  /** Acciones secundarias. */
  actions?: SessionEndAction[]
  /** Contenido propio de la actividad, bajo las cifras. */
  children?: ReactNode
}) {
  const [o, setO] = useState<SessionOutcome | null>(null)
  const [shown, setShown] = useState({ xp: 0, today: 0 })
  const [opened, setOpened] = useState(false)
  /** Una sola llamada a `finishSession` por sesión (en modo estricto el efecto se ejecuta dos veces). */
  const pending = useRef<{ id: string; p: Promise<SessionOutcome> } | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (pending.current?.id !== result.id) pending.current = { id: result.id, p: finishSession(result) }
    let alive = true
    pending.current.p.then(
      (out) => {
        if (!alive) return
        setO(out)
        setShown({ xp: 0, today: out.todayBefore })
        // El XP y la barra del objetivo suben un instante después de aparecer.
        window.setTimeout(() => {
          if (!alive) return
          setShown({ xp: out.result.xp + out.comboXp + out.rescueXp, today: out.todayAfter })
          juice('xp', { el: root.current?.querySelector('.g-xp') as HTMLElement | null })
          if (out.todayBefore < out.goal && out.todayAfter >= out.goal) window.setTimeout(() => juice('level'), 700)
        }, 450)
        juice('star', { el: root.current?.querySelector('.g-stars') as HTMLElement | null })
        if (out.stars === 3) confetti('big')
      },
      (e) => console.error('[jaque] Fin de sesión:', e),
    )
    return () => {
      alive = false
    }
  }, [result])

  const stars = o?.stars ?? null
  const goalPct = o && o.goal > 0 ? shown.today / o.goal : 0
  const goalDone = !!o && shown.today >= o.goal
  const chest = o?.chest

  return (
    <div ref={root} className="card animate-pop mx-auto max-w-md space-y-5 text-center" data-testid="session-end" data-kind={result.kind} data-stars={stars ?? ''}>
      <div className="flex items-center justify-center gap-3">
        <Coach mood={result.total > 0 && result.firstTry === 0 ? 'anima' : 'celebra'} size={56} />
        {/* F9: título como encabezado y con el foco al aparecer, para que el lector de pantalla anuncie el final. */}
        <h2 ref={title} tabIndex={-1} className="font-display text-2xl font-extrabold leading-tight outline-none">
          {TITLES[result.kind](result)}
        </h2>
      </div>

      <div className="relative mx-auto grid w-fit place-items-center pt-1">
        <span className="success-burst !top-1" aria-hidden="true" />
        <StarBadge stars={stars ?? 0} size={44} animate={stars !== null} />
      </div>

      <div className="flex justify-center text-3xl">
        <XpCounter value={shown.xp} />
      </div>

      <dl className="grid grid-cols-3 gap-2" data-testid="session-stats">
        <Stat icon="target" color="var(--color-ok)" label={t('Precisión')} value={result.total ? `${Math.round((o?.accuracy ?? result.firstTry / result.total) * 100)}%` : '—'} />
        <Stat icon="bolt" color="var(--color-gold)" label={t('Mejor combo')} value={result.bestCombo >= 2 ? `×${result.bestCombo}` : '—'} extra={o && o.comboXp > 0 ? `+${o.comboXp} XP` : undefined} />
        <Stat icon="flame" color="var(--color-flame)" label={t('Racha')} value={o ? String(o.streak) : '…'} extra={o?.streakUp ? '+1' : undefined} />
      </dl>

      {o && o.rescueXp > 0 && (
        // Diversión F6: bonus por repasar lo que estaba a punto de olvidarse.
        <div className="g-rescue animate-pop" data-testid="session-rescue">
          <RichIcon name="buoy" color="var(--color-ok)" size={30} />
          <span className="min-w-0 flex-1 text-left">
            <span className="block font-display text-lg font-extrabold leading-tight">{t('¡Rescate! ×{n}', { n: result.rescues ?? 0 })}</span>
            <span className="text-xs font-semibold text-gray-400">{t('Lo salvaste justo antes de olvidarlo')}</span>
          </span>
          <span className="figure text-lg text-gold-ink">+{o.rescueXp} XP</span>
        </div>
      )}

      {o && (
        <div className="space-y-1.5 text-left" data-testid="session-goal">
          <p className="flex items-center justify-between text-sm font-bold">
            <span className={goalDone ? 'text-ok' : 'text-gray-300'}>{goalDone ? t('¡Objetivo diario cumplido!') : t('Objetivo diario')}</span>
            <span className="figure tabular-nums text-gray-300">
              {Math.min(shown.today, o.goal)}/{o.goal} XP
            </span>
          </p>
          <GlowBar value={goalPct} color={goalDone ? 'var(--color-ok)' : 'var(--color-gold)'} label={t('Objetivo diario')} />
        </div>
      )}

      {o && o.missions.length > 0 && <MissionStrip missions={o.missions} fresh={o.missionsNow} />}

      {chest && (
        <div className="grid place-items-center gap-1" data-testid="session-chest" data-loot={chest.kind}>
          <Chest
            open={opened}
            size={84}
            onOpen={() => {
              setOpened(true)
              void openSessionChest(result.id, chest)
              // El XP del cofre también sube la barra del objetivo.
              setShown((v) => {
                if (o && v.today < o.goal && v.today + chest.xp >= o.goal) window.setTimeout(() => juice('level'), 600)
                return { ...v, today: v.today + chest.xp }
              })
            }}
            contents={
              chest.kind === 'freeze' ? (
                <span className="flex items-center gap-1 font-bold"><RichIcon name="flame" color="var(--color-sky)" size={20} /> {t('Congelador')} +{chest.xp} XP</span>
              ) : (
                <span className="font-bold">+{chest.xp} XP</span>
              )
            }
          />
          <p className="text-sm font-semibold text-gray-300">
            {opened
              ? chest.kind === 'freeze'
                ? t('Tu racha aguantará un día sin jugar.')
                : t('¡Para tu objetivo!')
              : // Contenido visible antes de abrir (nada de botín opaco).
                t('Sesión perfecta. Dentro: {loot}', { loot: chest.kind === 'freeze' ? `${t('Congelador')} + ${chest.xp} XP` : `${chest.xp} XP` })}
          </p>
        </div>
      )}

      {children}

      <div className="flex flex-col items-center gap-2">
        {chest && !opened ? (
          <GameButton icon="chest" onClick={() => (root.current?.querySelector('.g-chest') as HTMLButtonElement | null)?.click()}>
            {t('Abrir cofre')}
          </GameButton>
        ) : (
          <GameButton icon="bolt" onClick={primary.onClick}>
            <span data-testid={primary.testId}>{primary.label}</span>
          </GameButton>
        )}
        {chest && !opened && (
          <button className="btn min-h-12 w-full max-w-md rounded-full" onClick={primary.onClick} data-testid={primary.testId}>
            {primary.label}
          </button>
        )}
        {actions.map((a) => (
          <button key={a.label} className="btn min-h-12 w-full max-w-md rounded-full" onClick={a.onClick} data-testid={a.testId}>
            {a.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function Stat({ icon, color, label, value, extra }: { icon: 'target' | 'bolt' | 'flame'; color: string; label: string; value: string; extra?: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-[14px] bg-gray-900 px-1 py-2">
      <RichIcon name={icon} color={color} size={24} />
      <dd className="figure text-xl leading-none">{value}</dd>
      <dt className="text-xs font-semibold text-gray-400">{label}</dt>
      {extra && <span className="figure animate-pop text-xs text-gold-ink">{extra}</span>}
    </div>
  )
}

/** Las 3 misiones de hoy en pequeño; las recién cumplidas saltan con su «+XP». */
export function MissionStrip({ missions, fresh = [] }: { missions: DailyMission[]; fresh?: string[] }) {
  const all = fresh.includes('all')
  return (
    <div className="space-y-2" data-testid="session-missions">
      <p className="text-left text-xs font-bold uppercase tracking-wide text-gray-400">{all ? t('¡Misiones de hoy completadas! +{n} XP', { n: MISSIONS_ALL_XP }) : t('Misiones de hoy')}</p>
      <div className="grid grid-cols-3 gap-2">
        {missions.map((m) => (
          <DailyRing key={m.kind} m={m} fresh={fresh.includes(m.kind)} />
        ))}
      </div>
    </div>
  )
}

/** Anillo de progreso de una misión diaria con su icono (hecha → verde con ✓). */
export function DailyRing({ m, fresh = false, size = 52, onClick }: { m: DailyMission; fresh?: boolean; size?: number; onClick?: () => void }) {
  const look = DAILY_LOOK[m.kind]
  const r = 20
  const c = 2 * Math.PI * r
  const p = m.total ? m.done / m.total : 0
  const body = (
    <>
      <span className={`relative grid place-items-center ${fresh ? 'animate-pop' : ''}`} style={{ width: size, height: size }}>
        <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="24" cy="24" r={r} fill="none" stroke="var(--color-gray-700)" strokeWidth="4" />
          {p > 0 && (
            <circle
              cx="24"
              cy="24"
              r={r}
              fill="none"
              stroke={m.complete ? 'var(--color-ok)' : look.color}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - p)}
              className="transition-[stroke-dashoffset] duration-700"
            />
          )}
        </svg>
        <RichIcon name={m.complete ? 'check' : look.icon} color={m.complete ? 'var(--color-ok)' : look.color} size={Math.round(size * 0.46)} />
      </span>
      <span className="text-xs font-bold leading-tight text-gray-300">{dailyTitle(m)}</span>
      <span className={`figure text-xs tabular-nums ${fresh ? 'animate-pop text-gold-ink' : 'text-gray-400'}`}>{fresh ? `+${MISSION_XP} XP` : dailyShort(m)}</span>
    </>
  )
  const cls = 'flex flex-col items-center gap-1 rounded-[14px] px-1 py-1.5'
  const label = `${dailyTitle(m)}${m.complete ? '. ' + t('Hecha') : ` (${m.done}/${m.total})`}`
  return onClick ? (
    <button className={`${cls} transition-transform hover:bg-gray-900/20 active:scale-95`} onClick={onClick} aria-label={label} data-testid={`daily-${m.kind}`}>
      {body}
    </button>
  ) : (
    <div className={cls} aria-label={label} role="img" data-testid={`daily-${m.kind}`}>
      {body}
    </div>
  )
}
