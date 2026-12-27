import { useCallback, useEffect, useId, useState } from 'react'
import { locale, t } from '../../i18n'
import type { PlanTask } from '../../lib/plan'
import {
  countdown,
  daysBetween,
  EFFORT_MINUTES,
  EFFORTS,
  endOf,
  MAX_DAYS,
  prepDays,
  PREP_WEAKNESSES,
  tournamentProblem,
  TRAINS,
  type Effort,
  type PrepFocus,
  type Tournament,
  type Train,
} from '../../lib/tournament'
import type { Clock } from '../../lib/pace'
import { addDays, dayKey } from '../../lib/xp'
import ConfirmDialog from '../../ui/ConfirmDialog'
import { GameButton, GlowBar, ScreenTitle } from '../../ui/game'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { CoachSays, HeroCard } from '../../ui/kit'
import RichIcon, { type RichIconName } from '../../ui/RichIcon'
import { GAMES_EVENT } from '../account/links'
import { SYNCED_EVENT } from '../account/syncStore'
import { XP_EVENT } from '../gamification/store'
import { PILLAR_LOOK } from '../lessons/look'
import { PILLAR_RICH } from '../lessons/pathData'
import { TaskList } from '../plan/DailyPlan'
import { celebrateIfPlanDone, loadTodayPlan, type TodayPlan } from '../plan/todayPlan'
import { REVIEWS_EVENT } from '../review/analysisQueue'
import { ClockPicker, VariantPicker } from '../play/SpecPicker'
import CupTags from './CupTags'
import { gameTitle, pillarsOf } from './look'
import { loadTournaments, removeTournament, saveTournament } from './store'

/** Días del camino a la vista; el resto, con «Ver todos». */
const SHOWN = 7
const GOLD = 'var(--color-gold)'

export interface TournamentNav {
  onTask: (task: PlanTask) => void
  onGames: () => void
  /** Apuntar una partida del torneo. */
  onRecord: (v960: boolean) => void
  onReport: () => void
  onScout: () => void
}

function focusLook(f: PrepFocus): { icon: RichIconName; color: string; title: string } {
  switch (f.kind) {
    case 'weakness':
      return { icon: PILLAR_RICH[f.weakness!.pillar] ?? 'target', color: PILLAR_LOOK[f.weakness!.pillar]?.color ?? 'var(--color-tactics)', title: f.weakness!.label }
    case 'mix':
      return { icon: 'puzzle', color: 'var(--color-tactics)', title: t('Táctica variada') }
    case 'mistakes':
      return { icon: 'repeat', color: 'var(--color-analysis)', title: t('Tus errores') }
    case 'game':
      return { icon: 'knight', color: GOLD, title: gameTitle(f.game) }
    case 'openings':
      return { icon: 'book', color: 'var(--color-openings)', title: t('Aperturas') }
    case 'tactics':
      return { icon: 'bolt', color: 'var(--color-tactics)', title: t('Táctica corta') }
    case 'calc':
      return { icon: 'brain', color: 'var(--color-calc)', title: t('Cálculo') }
    case 'endgames':
      return { icon: 'castle', color: 'var(--color-endgames)', title: t('Finales') }
    case 'principles':
      return { icon: 'dice', color: 'var(--color-openings)', title: t('Salidas de 960') }
    case 'light':
      return { icon: 'heart', color: 'var(--color-ok)', title: t('Día suave') }
    case 'event':
      return { icon: 'trophy', color: GOLD, title: t('¡El torneo!') }
  }
}

const EFFORT_LOOK: Record<Effort, { icon: RichIconName; color: string; name: string }> = {
  easy: { icon: 'heart', color: 'var(--color-ok)', name: t('Sin agobios') },
  serious: { icon: 'target', color: 'var(--color-tactics)', name: t('En serio') },
  max: { icon: 'flame', color: 'var(--color-flame)', name: t('A tope') },
}

const TRAIN_NAME: Record<Train, string> = {
  weakness: t('Puntos débiles'),
  mistakes: t('Tus errores'),
  openings: t('Aperturas'),
  game: t('Partidas serias'),
}

const dateOf = (day: string, long = false) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(locale(), long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' })

/** Preparar torneos: dices cuáles, cuándo y cómo de en serio, y sale un plan día a día con tus fallos. */
export default function TournamentPage({ nav }: { nav: TournamentNav }) {
  const [cups, setCups] = useState<Tournament[] | null>(null)
  const [plan, setPlan] = useState<TodayPlan | null>(null)
  /** Torneo que se está cambiando, o «new». */
  const [editing, setEditing] = useState<string | null>(null)
  const load = useCallback(async () => {
    const p = await loadTodayPlan()
    // Las partidas no dan XP: aquí se apunta también el día que se cierra con una.
    if (p.complete) await celebrateIfPlanDone().catch(() => {})
    setCups(await loadTournaments())
    setPlan(p)
  }, [])
  useEffect(() => {
    const on = () => void load()
    on()
    const evs = [XP_EVENT, GAMES_EVENT, REVIEWS_EVENT, SYNCED_EVENT]
    evs.forEach((e) => window.addEventListener(e, on))
    return () => evs.forEach((e) => window.removeEventListener(e, on))
  }, [load])

  const save = async (cup: Tournament) => {
    await saveTournament(cup)
    setEditing(null)
    await load()
  }
  const remove = async (id: string) => {
    await removeTournament(id)
    await load()
  }

  const today = dayKey()
  const active = cups?.filter((c) => endOf(c) >= today) ?? []
  const past = cups?.filter((c) => endOf(c) < today) ?? []
  const cup = cups?.find((c) => c.id === editing)
  return (
    <div className="space-y-5" data-testid="tournament-page">
      <ScreenTitle icon="medal" color={GOLD} title={t('Torneo')} />
      {!cups || !plan ? (
        <div className="card h-40 animate-pulse" aria-busy="true" />
      ) : (
        <>
          {!editing &&
            past.map((c) => (
              <section key={c.id} className="card mx-auto max-w-2xl space-y-4">
                <CoachSays mood="celebra" title={c.name}>
                  <p>{t('¿Qué tal fue? Mira tus partidas del torneo: de ahí sale lo siguiente que entrenar.')}</p>
                </CoachSays>
                <div className="flex flex-wrap gap-2">
                  <button className="btn btn-primary" onClick={() => nav.onRecord(c.variant === 'chess960')}>
                    <Icon name="edit" size={18} /> {t('Apuntar una partida')}
                  </button>
                  <button className="btn" onClick={nav.onGames}>
                    {t('Ver mis partidas')}
                  </button>
                  <button className="btn btn-ghost" aria-label={`${t('Quitar el torneo')}: ${c.name}`} onClick={() => void remove(c.id)}>
                    {t('Quitar')}
                  </button>
                </div>
              </section>
            ))}
          {editing || !active.length ? (
            <TournamentForm
              key={editing ?? 'first'}
              cup={cup}
              today={today}
              onCancel={editing ? () => setEditing(null) : undefined}
              onSave={(v) => {
                juice('star')
                void save(cup ? { ...cup, ...v } : { id: Date.now().toString(36), created: today, done: [], ...v })
              }}
            />
          ) : (
            <Prep cups={active} plan={plan} today={today} nav={nav} onEdit={setEditing} onDelete={(id) => void remove(id)} />
          )}
        </>
      )}
    </div>
  )
}

type FormValues = Pick<Tournament, 'name' | 'date' | 'effort' | 'train' | 'clock' | 'variant' | 'days'>

function TournamentForm({ cup, today, onSave, onCancel }: { cup?: Tournament; today: string; onSave: (v: FormValues) => void; onCancel?: () => void }) {
  const [name, setName] = useState(cup?.name ?? '')
  const [date, setDate] = useState(cup?.date ?? '')
  const [effort, setEffort] = useState<Effort | undefined>(cup ? cup.effort : 'serious')
  const [train, setTrain] = useState<Train[]>(cup?.train ?? TRAINS)
  /** `null`: el ritmo escrito a mano no vale. */
  const [clock, setClock] = useState<Clock | undefined | null>(cup?.clock)
  const [v960, setV960] = useState(cup?.variant === 'chess960')
  const [days, setDays] = useState(cup?.days ?? 1)
  const ids = useId()
  // Un torneo ya empezado se puede retocar.
  const problem = tournamentProblem(name, date, cup && cup.date < today ? cup.date : today) || clock === null
  const field = 'mt-1 w-full rounded-[12px] border-2 border-gray-700 bg-gray-900 px-3 py-2.5 text-base'
  return (
    <form
      className="card mx-auto max-w-2xl space-y-4"
      data-tour="tournament-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (!problem) onSave({ name: name.trim(), date, effort, train, clock: clock ?? undefined, variant: v960 ? 'chess960' : undefined, days: days > 1 ? days : undefined })
      }}
    >
      <CoachSays mood="anima">
        <p>{t('¿Tienes un torneo? Dime cuándo y te preparo un plan con tus fallos.')}</p>
      </CoachSays>
      <label htmlFor={`${ids}n`} className="block font-bold">
        {t('¿Qué torneo es?')}
        <input id={`${ids}n`} className={field} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Open de mi club')} autoComplete="off" />
      </label>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
      <label htmlFor={`${ids}d`} className="block font-bold">
        {t('¿Qué día empieza?')}
        <input id={`${ids}d`} type="date" className={field} min={today} max={addDays(today, 366)} value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
        <div role="group" aria-label={t('Días que dura')}>
          <p className="font-bold" aria-hidden="true">{t('¿Cuánto dura?')}</p>
          <div className="mt-1 flex items-center rounded-[12px] border-2 border-gray-700 bg-gray-900">
            <button type="button" className="grid h-11 w-9 place-items-center text-xl font-bold disabled:opacity-40" aria-label={t('Un día menos')} disabled={days <= 1} onClick={() => setDays(days - 1)}>
              −
            </button>
            <span className="min-w-12 text-center text-sm font-bold" aria-live="polite">{days === 1 ? t('1 día') : t('{n} días', { n: days })}</span>
            <button type="button" className="grid h-11 w-9 place-items-center text-xl font-bold disabled:opacity-40" aria-label={t('Un día más')} disabled={days >= MAX_DAYS} onClick={() => setDays(days + 1)}>
              +
            </button>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <p className="font-bold">{t('¿A qué se juega?')}</p>
        <VariantPicker label={t('Modalidad')} v960={v960} onChange={setV960} />
        <ClockPicker label={t('Ritmo')} none={t('No lo sé')} clock={clock ?? undefined} onChange={setClock} />
      </div>
      <div className="space-y-2">
        <p id={`${ids}e`} className="font-bold">
          {t('¿Cómo de en serio vas?')}
        </p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby={`${ids}e`}>
          {EFFORTS.map((e) => {
            const look = EFFORT_LOOK[e]
            const on = effort === e
            return (
              <button
                key={e}
                type="button"
                role="radio"
                aria-checked={on}
                className={`flex min-w-0 flex-col items-center gap-1 rounded-[14px] border-2 px-1 py-3 text-center ${on ? 'border-brand bg-brand-soft' : 'border-gray-700'}`}
                onClick={() => setEffort(e)}
              >
                <RichIcon name={look.icon} color={look.color} size={36} />
                <span className="font-bold leading-tight">{look.name}</span>
                <span className="text-xs font-semibold text-gray-300">{t('{n} min al día', { n: EFFORT_MINUTES[e] })}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="space-y-2">
        <p id={`${ids}t`} className="font-bold">
          {t('¿Qué quieres practicar?')}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${ids}t`}>
          {TRAINS.map((x) => {
            const on = train.includes(x)
            return (
              // Siempre queda al menos uno: el último no se puede quitar.
              <button key={x} type="button" className="chip" aria-pressed={on} disabled={on && train.length === 1} onClick={() => setTrain(TRAINS.filter((y) => (y === x ? !on : train.includes(y))))}>
                {on && <Icon name="check" size={16} />}
                {x === 'openings' && v960 ? t('Salidas de 960') : TRAIN_NAME[x]}
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex gap-2">
        <GameButton type="submit" className="flex-1" disabled={!!problem}>
          {cup ? t('Guardar') : t('Crear mi plan')}
        </GameButton>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            {t('Cancelar')}
          </button>
        )}
      </div>
    </form>
  )
}

function CupCard({ cup, today, onEdit, onDelete }: { cup: Tournament; today: string; onEdit: () => void; onDelete: () => void }) {
  const total = Math.max(1, daysBetween(cup.created, cup.date) + 1)
  return (
    <HeroCard color={GOLD} icon="trophy">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold leading-tight [overflow-wrap:anywhere]">{cup.name}</p>
          <p className="text-sm font-semibold text-white/75 first-letter:uppercase">{dateOf(cup.date, true)}</p>
        </div>
        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/12" onClick={onEdit} aria-label={`${t('Cambiar el torneo')}: ${cup.name}`}>
          <Icon name="sliders" size={20} />
        </button>
        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/12" onClick={onDelete} aria-label={`${t('Quitar el torneo')}: ${cup.name}`}>
          <Icon name="trash" size={20} />
        </button>
      </div>
      <CupTags cup={cup} className="mt-3" />
      <p className="figure mt-3 text-4xl leading-none text-[#c6f432]" data-testid="tournament-left">
        {cup.date < today ? t('Día {n} de {total}', { n: daysBetween(cup.date, today) + 1, total: cup.days! }) : countdown(daysBetween(today, cup.date))}
      </p>
      {cup.effort && (
        <p className="mt-3 flex items-center gap-2 font-bold" data-testid="tournament-effort">
          <RichIcon name={EFFORT_LOOK[cup.effort].icon} color={EFFORT_LOOK[cup.effort].color} size={24} />
          {EFFORT_LOOK[cup.effort].name} · {t('{n} min al día', { n: EFFORT_MINUTES[cup.effort] })}
        </p>
      )}
      <div className="mt-4">
        <GlowBar value={Math.min(1, cup.done.length / total)} color="var(--color-ok)" label={t('Días de preparación hechos')} />
        <p className="mt-1.5 text-sm font-semibold text-white/75">{t('{done} de {total} días hechos', { done: cup.done.length, total })}</p>
      </div>
    </HeroCard>
  )
}

/** Por qué el plan es el que es: lo que más pesa en cada torneo. */
function Why({ cups }: { cups: Tournament[] }) {
  if (!cups.some((c) => c.clock || c.variant)) return null
  const keep = cups.some((c) => c.variant) && cups.find((c) => !c.variant && (!c.train?.length || c.train.includes('openings')))
  return (
    <section className="card space-y-3" data-testid="tournament-why">
      <h2 className="text-lg">{t('Por qué este plan')}</h2>
      {cups.map((c) => (
        <div key={c.id} className="space-y-1.5">
          {cups.length > 1 && <p className="truncate text-sm font-bold text-gray-300">{c.name}</p>}
          <ul className="flex flex-wrap gap-2">
            {pillarsOf(c).map((p) => (
              <li key={p.label} className="flex min-w-[76px] flex-1 flex-col items-center gap-1 rounded-[12px] bg-gray-900 px-1.5 py-2 text-center text-xs font-bold leading-tight">
                <RichIcon name={p.icon} color={p.color} size={30} />
                {p.label}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {cups.some((c) => !c.train?.length || c.train.includes('game')) && <p className="text-sm text-gray-400">{t('También cuentan las que juegues fuera a ese ritmo, si tienes tu cuenta conectada.')}</p>}
      {keep && <p className="text-sm text-gray-400">{t('Tu repertorio se mantiene por {name}.', { name: keep.name })}</p>}
    </section>
  )
}

function Prep({ cups, plan, today, nav, onEdit, onDelete }: { cups: Tournament[]; plan: TodayPlan; today: string; nav: TournamentNav; onEdit: (id: string) => void; onDelete: (id: string) => void }) {
  const [all, setAll] = useState(false)
  const [asking, setAsking] = useState<Tournament | null>(null)
  const days = prepDays(today, cups, plan.weaknesses, plan.reviewedGames > 0)
  const shown = all || days.length <= SHOWN + 1 ? days : days.slice(0, SHOWN)
  const top = plan.weaknesses.slice(0, PREP_WEAKNESSES)
  /** El que se está jugando hoy. */
  const playing = cups.find((c) => c.date <= today)
  return (
    <>
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-3 ${cups.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {cups.map((c) => (
          <CupCard key={c.id} cup={c} today={today} onEdit={() => onEdit(c.id)} onDelete={() => setAsking(c)} />
        ))}
      </div>
      {cups.length > 1 && <p className="text-sm text-gray-400">{t('Un solo plan para todos: afloja antes de cada uno y sigue el ritmo del más serio.')}</p>}
      {playing && (
        <GameButton icon="book" className="w-full" onClick={() => nav.onRecord(playing.variant === 'chess960')}>
          {t('Apuntar una partida')}
        </GameButton>
      )}
      <Why cups={cups} />
      <button className="btn w-full" onClick={() => onEdit('new')}>
        <Icon name="calendar" size={18} /> {t('Añadir otro torneo')}
      </button>
      <ConfirmDialog
        open={!!asking}
        title={t('¿Quitar «{name}»?', { name: asking?.name ?? '' })}
        confirmLabel={t('Quitar')}
        onClose={() => setAsking(null)}
        onConfirm={() => {
          if (asking) onDelete(asking.id)
          setAsking(null)
        }}
      >
        <p>{cups.length > 1 ? t('Tu plan seguirá con los otros torneos.') : t('Tu plan diario volverá a ser el de siempre.')}</p>
      </ConfirmDialog>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <section className="space-y-3">
          <h2 className="text-xl">{t('Hoy')}</h2>
          <TaskList tasks={plan.plan.tasks} progress={plan.progress} onTask={nav.onTask} />
          <button className="btn w-full" onClick={nav.onScout}>
            <Icon name="search" size={18} /> {t('Estudia a un rival')}
          </button>
        </section>
        <div className="space-y-5">
          <section className="card space-y-3">
            <h2 className="text-lg">{t('Lo que vamos a arreglar')}</h2>
            {top.length > 0 ? (
              <ul className="space-y-2">
                {top.map((w) => {
                  const look = focusLook({ kind: 'weakness', weakness: w })
                  return (
                    <li key={w.id} className="flex items-center gap-3 rounded-[12px] bg-gray-900 p-2.5">
                      <RichIcon name={look.icon} color={look.color} size={30} />
                      <span className="min-w-0 flex-1 font-bold leading-tight">{w.label}</span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-sm text-gray-300">{t('Analiza tus partidas y el plan se hará con tus fallos.')}</p>
            )}
            <button className="btn w-full" onClick={top.length ? nav.onReport : nav.onGames}>
              {top.length ? t('Ver tus puntos débiles') : t('Ver mis partidas')}
            </button>
          </section>
          <section className="card space-y-3">
            <h2 className="text-lg">{t('Camino al torneo')}</h2>
            <ol className="space-y-1.5" data-testid="tournament-days">
              {shown.map((d) => {
                const look = focusLook(d.focus)
                const now = d.day === today
                const ok = cups.some((c) => c.done.includes(d.day))
                return (
                  <li key={d.day} aria-current={now ? 'date' : undefined} className={`flex items-center gap-3 rounded-[12px] p-2 ${now ? 'bg-brand-soft' : 'bg-gray-900'}`}>
                    <RichIcon name={ok ? 'check' : look.icon} color={ok ? 'var(--color-ok)' : look.color} size={30} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold leading-tight [overflow-wrap:anywhere]">{d.events.length ? d.events.map((c) => c.name).join(', ') : look.title}</span>
                      <span className="block text-xs font-semibold text-gray-400 first-letter:uppercase">{now ? t('Hoy') : dateOf(d.day)}</span>
                    </span>
                  </li>
                )
              })}
            </ol>
            {shown.length < days.length && (
              <button className="btn w-full" onClick={() => setAll(true)}>
                {t('Ver los {n} días', { n: days.length })}
              </button>
            )}
            <p className="text-xs text-gray-400">{t('Se ajusta cada día según lo que vayas fallando.')}</p>
          </section>
        </div>
      </div>
    </>
  )
}
