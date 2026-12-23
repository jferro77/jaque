import { useCallback, useEffect, useId, useState } from 'react'
import { locale, t } from '../../i18n'
import { getSetting, setSetting } from '../../lib/db'
import type { PlanTask } from '../../lib/plan'
import { countdown, daysBetween, prepDays, PREP_WEAKNESSES, TOURNAMENT_KEY, tournamentProblem, type PrepFocus, type Tournament } from '../../lib/tournament'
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

/** Días del camino a la vista; el resto, con «Ver todos». */
const SHOWN = 7
const GOLD = 'var(--color-gold)'

export interface TournamentNav {
  onTask: (task: PlanTask) => void
  onGames: () => void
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
      return { icon: 'knight', color: GOLD, title: t('Partida seria') }
    case 'openings':
      return { icon: 'book', color: 'var(--color-openings)', title: t('Aperturas') }
    case 'light':
      return { icon: 'heart', color: 'var(--color-ok)', title: t('Día suave') }
    case 'event':
      return { icon: 'trophy', color: GOLD, title: t('¡El torneo!') }
  }
}

const dateOf = (day: string, long = false) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(locale(), long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' })

/** Preparar un torneo: dices cuál y cuándo, y sale un plan día a día con tus fallos. */
export default function TournamentPage({ nav }: { nav: TournamentNav }) {
  const [cup, setCup] = useState<Tournament | null | undefined>(undefined)
  const [plan, setPlan] = useState<TodayPlan | null>(null)
  const [editing, setEditing] = useState(false)
  const load = useCallback(async () => {
    const p = await loadTodayPlan()
    // Las partidas no dan XP: aquí se apunta también el día que se cierra con una.
    if (p.complete) await celebrateIfPlanDone().catch(() => {})
    setCup(await getSetting<Tournament | null>(TOURNAMENT_KEY, null))
    setPlan(p)
  }, [])
  useEffect(() => {
    const on = () => void load()
    on()
    const evs = [XP_EVENT, GAMES_EVENT, REVIEWS_EVENT, SYNCED_EVENT]
    evs.forEach((e) => window.addEventListener(e, on))
    return () => evs.forEach((e) => window.removeEventListener(e, on))
  }, [load])

  const save = async (next: Tournament | null) => {
    await setSetting(TOURNAMENT_KEY, next)
    setEditing(false)
    await load()
  }

  const today = dayKey()
  return (
    <div className="space-y-5" data-testid="tournament-page">
      <ScreenTitle icon="medal" color={GOLD} title={t('Torneo')} />
      {cup === undefined || !plan ? (
        <div className="card h-40 animate-pulse" aria-busy="true" />
      ) : !cup || editing ? (
        <TournamentForm
          cup={cup}
          today={today}
          onCancel={cup ? () => setEditing(false) : undefined}
          onSave={(name, date) => {
            juice('star')
            void save(cup ? { ...cup, name, date } : { id: Date.now().toString(36), name, date, created: today, done: [] })
          }}
        />
      ) : cup.date < today ? (
        <section className="card mx-auto max-w-2xl space-y-4">
          <CoachSays mood="celebra" title={cup.name}>
            <p>{t('¿Qué tal fue? Mira tus partidas del torneo: de ahí sale lo siguiente que entrenar.')}</p>
          </CoachSays>
          <div className="flex flex-wrap gap-2">
            <GameButton onClick={nav.onGames}>{t('Ver mis partidas')}</GameButton>
            <button className="btn" onClick={() => void save(null)}>
              {t('Preparar otro torneo')}
            </button>
          </div>
        </section>
      ) : (
        <Prep cup={cup} plan={plan} today={today} nav={nav} onEdit={() => setEditing(true)} onDelete={() => void save(null)} />
      )}
    </div>
  )
}

function TournamentForm({ cup, today, onSave, onCancel }: { cup: Tournament | null; today: string; onSave: (name: string, date: string) => void; onCancel?: () => void }) {
  const [name, setName] = useState(cup?.name ?? '')
  const [date, setDate] = useState(cup?.date ?? '')
  const ids = useId()
  const problem = tournamentProblem(name, date, today)
  const field = 'mt-1 w-full rounded-[12px] border-2 border-gray-700 bg-gray-900 px-3 py-2.5 text-base'
  return (
    <form
      className="card mx-auto max-w-2xl space-y-4"
      data-tour="tournament-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (!problem) onSave(name.trim(), date)
      }}
    >
      <CoachSays mood="anima">
        <p>{t('¿Tienes un torneo? Dime cuándo y te preparo un plan con tus fallos.')}</p>
      </CoachSays>
      <label htmlFor={`${ids}n`} className="block font-bold">
        {t('¿Qué torneo es?')}
        <input id={`${ids}n`} className={field} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Open de mi club')} autoComplete="off" />
      </label>
      <label htmlFor={`${ids}d`} className="block font-bold">
        {t('¿Qué día empieza?')}
        <input id={`${ids}d`} type="date" className={field} min={today} max={addDays(today, 366)} value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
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

function Prep({ cup, plan, today, nav, onEdit, onDelete }: { cup: Tournament; plan: TodayPlan; today: string; nav: TournamentNav; onEdit: () => void; onDelete: () => void }) {
  const [all, setAll] = useState(false)
  const [asking, setAsking] = useState(false)
  const left = daysBetween(today, cup.date)
  const total = Math.max(1, daysBetween(cup.created, cup.date) + 1)
  const days = prepDays(today, cup.date, plan.weaknesses, plan.reviewedGames > 0)
  const shown = all || days.length <= SHOWN + 1 ? days : days.slice(0, SHOWN)
  const top = plan.weaknesses.slice(0, PREP_WEAKNESSES)
  return (
    <>
      <HeroCard color={GOLD} icon="trophy">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl font-bold leading-tight [overflow-wrap:anywhere]">{cup.name}</p>
            <p className="text-sm font-semibold text-white/75 first-letter:uppercase">{dateOf(cup.date, true)}</p>
          </div>
          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/12" onClick={onEdit} aria-label={t('Cambiar el torneo')}>
            <Icon name="sliders" size={20} />
          </button>
          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/12" onClick={() => setAsking(true)} aria-label={t('Quitar el torneo')}>
            <Icon name="trash" size={20} />
          </button>
        </div>
        <p className="figure mt-3 text-4xl leading-none text-[#c6f432]" data-testid="tournament-left">
          {countdown(left)}
        </p>
        <div className="mt-4">
          <GlowBar value={Math.min(1, cup.done.length / total)} color="var(--color-ok)" label={t('Días de preparación hechos')} />
          <p className="mt-1.5 text-sm font-semibold text-white/75">{t('{done} de {total} días hechos', { done: cup.done.length, total })}</p>
        </div>
      </HeroCard>
      <ConfirmDialog open={asking} title={t('¿Quitar este torneo?')} confirmLabel={t('Quitar')} onClose={() => setAsking(false)} onConfirm={onDelete}>
        <p>{t('Tu plan diario volverá a ser el de siempre.')}</p>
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
                const ok = cup.done.includes(d.day)
                return (
                  <li key={d.day} aria-current={now ? 'date' : undefined} className={`flex items-center gap-3 rounded-[12px] p-2 ${now ? 'bg-brand-soft' : 'bg-gray-900'}`}>
                    <RichIcon name={ok ? 'check' : look.icon} color={ok ? 'var(--color-ok)' : look.color} size={30} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold leading-tight">{look.title}</span>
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
