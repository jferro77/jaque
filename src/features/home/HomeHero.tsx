import { useEffect, useRef, useState } from 'react'
import { t } from '../../i18n'
import { coachNudge, type NudgeAction } from '../../lib/coachNudge'
import type { PlanTask } from '../../lib/plan'
import { bonusFreezeDays } from '../../lib/session'
import { REPAIR_XP, repairedDays, repairOffer, repairRef } from '../../lib/streak'
import Coach from '../../ui/Coach'
import Flame from '../../ui/Flame'
import { GameButton, GlowBar, LevelBadge } from '../../ui/game'
import { useEquipped } from '../../ui/cosmetics'
import { confetti, juice } from '../../ui/juice'
import type { RichIconName } from '../../ui/RichIcon'
import { award, useGami, XP_EVENT } from '../gamification/store'
import { useIgnite } from '../gamification/useIgnite'
import { lastResume } from '../lessons/resume'
import { PILLAR_RICH, usePath } from '../lessons/pathData'
import { useMemory } from '../recall/memoryData'
import { nextPlanTask } from '../plan/todayPlan'

/*
 * Diversión F8 · Cabecera de Inicio: el entrenador con un solo aviso (racha, rescate, cofre…), tres cifras (racha,
 * nivel y objetivo de hoy) y **un** botón grande «Continuar» que lleva a lo siguiente: la lección a medias, la
 * próxima tarea del plan o el camino de lecciones.
 */

export interface HeroNav {
  onLesson: (id: string) => void
  onTask: (task: PlanTask) => void
  onLessons: () => void
  onDaily: () => void
  onRecall: () => void
  onProgress: () => void
  onCollection: () => void
}

interface Next {
  eyebrow: string
  title: string
  icon: RichIconName
  go: () => void
}

/** Icono de cada tipo de tarea del plan en el botón «Continuar». */
const TASK_ICON: Partial<Record<PlanTask['kind'], RichIconName>> = {
  mistakes: 'crack',
  convert: 'trophy',
  analyze: 'target',
  openings: 'book',
  learnLine: 'book',
  repertoire: 'book',
  review: 'repeat',
  lessonReview: 'repeat',
  puzzles: 'puzzle',
  vision: 'bulb',
  game: 'knight',
}

function useNext(nav: HeroNav): Next | null {
  const [next, setNext] = useState<Next | null>(null)
  const navRef = useRef(nav)
  useEffect(() => {
    navRef.current = nav
  })
  useEffect(() => {
    let alive = true
    const read = async () => {
      const r = await lastResume().catch(() => null)
      if (r) {
        return {
          eyebrow: t('Continuar: paso {step} de {total}', { step: r.step, total: r.total }),
          title: r.lesson.title,
          icon: PILLAR_RICH[r.lesson.pillar] ?? 'map',
          go: () => navRef.current.onLesson(r.lesson.id),
        }
      }
      const task = await nextPlanTask().catch(() => undefined)
      if (task) {
        const pillar = task.kind === 'lesson' ? task.lessonId?.split('-')[1] : undefined
        return {
          eyebrow: t('Tu plan de hoy'),
          title: task.title,
          icon: (pillar && PILLAR_RICH[pillar]) || TASK_ICON[task.kind] || 'map',
          go: () => navRef.current.onTask(task),
        }
      }
      return { eyebrow: t('Plan de hoy hecho'), title: t('Sigue tu camino de lecciones'), icon: 'map' as const, go: () => navRef.current.onLessons() }
    }
    const load = () => void read().then((n) => alive && setNext(n))
    load()
    window.addEventListener(XP_EVENT, load)
    return () => {
      alive = false
      window.removeEventListener(XP_EVENT, load)
    }
  }, [])
  return next
}

export default function HomeHero({ nav, level }: { nav: HeroNav; level: number }) {
  const g = useGami()
  const memory = useMemory()
  const path = usePath(level)
  const next = useNext(nav)
  const igniting = useIgnite()
  const frame = useEquipped('frame')
  const [repairing, setRepairing] = useState(false)
  const [hour] = useState(() => new Date().getHours())
  const bubble = useRef<HTMLDivElement>(null)

  if (!g) return <section className="h-[300px] animate-pulse rounded-[var(--radius-card)] bg-gray-800" aria-busy="true" />

  const days = g.events.map((e) => e.day)
  const repaired = repairedDays(g.events)
  const offer = repairOffer(days, g.today, bonusFreezeDays(g.events), repaired)
  const last = days.filter((d) => d <= g.today).sort().at(-1)
  const away = last ? Math.round((Date.parse(g.today) - Date.parse(last)) / 86_400_000) : 0
  const chests = (path.view ?? []).flatMap((u) => u.nodes).filter((n) => n.kind === 'chest' && n.ready && !n.opened).length
  const nudge = coachNudge({
    hour,
    streak: g.streak,
    xpToday: g.xp.today,
    goal: g.goal,
    goalMet: g.xp.goalMet,
    dailyDone: g.dailyDone,
    rescue: memory?.report.rescue ?? 0,
    due: memory?.recallDue ?? 0,
    chests,
    repair: offer,
    away,
  })

  const act = async (a: NudgeAction) => {
    if (a === 'daily') return nav.onDaily()
    if (a === 'recall') return nav.onRecall()
    if (a === 'lessons') return nav.onLessons()
    if (!offer || repairing) return
    setRepairing(true)
    try {
      await award('repair', REPAIR_XP, repairRef(offer.day))
      juice('level', { el: bubble.current })
      void confetti('big', bubble.current)
    } finally {
      setRepairing(false)
    }
  }
  const actionLabel: Record<NudgeAction, string> = {
    repair: t('Recuperar racha (+{n} XP)', { n: REPAIR_XP }),
    daily: t('Puzzle del día'),
    recall: t('Al rescate'),
    lessons: t('Ir al mapa'),
  }
  const s = g.streak
  const goalPct = Math.min(1, g.xp.today / g.goal)

  return (
    <section className="g-hero space-y-4" aria-label={t('Hoy')} data-testid="home-hero">
      <div ref={bubble} className="flex items-end gap-3">
        <Coach size={72} mood={nudge.mood} className="shrink-0 animate-pop" />
        <div className="g-hero-bubble relative mb-1 min-w-0 flex-1 animate-rise" data-testid="coach-nudge" data-kind={nudge.kind}>
          <p className="font-display text-[17px] font-semibold leading-snug">{nudge.text}</p>
          {nudge.action && (
            <button className="btn mt-2 min-h-9 px-3 text-sm" disabled={repairing} onClick={() => void act(nudge.action!)}>
              {actionLabel[nudge.action]}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-2.5" data-tour="home-stats">
        <button
          className={`g-stat ${s.activeToday ? 'is-lit' : ''}`}
          onClick={nav.onProgress}
          aria-label={t('Racha: {n} {days}. Ver progreso', { n: s.current, days: s.current === 1 ? t('día') : t('días') })}
        >
          <Flame size={28} lit={s.activeToday} igniting={igniting} />
          <span key={igniting ? 'up' : 'still'} className={`figure text-2xl leading-none tabular-nums ${igniting ? 'count-bump' : ''}`}>
            {s.current}
          </span>
        </button>
        <button className="g-stat" onClick={nav.onCollection} aria-label={t('Nivel {n}. Ver tu vitrina', { n: g.level.level })}>
          <LevelBadge level={g.level.level} glyph={g.level.tier.glyph} color={g.level.tier.color} frame={frame} size={34} />
          <span className="figure text-2xl leading-none tabular-nums">{g.level.level}</span>
        </button>
        <button className="g-stat min-w-0 flex-col !items-stretch !gap-1.5" onClick={nav.onProgress} aria-label={t('Objetivo diario: {xp} de {goal} XP', { xp: g.xp.today, goal: g.goal })}>
          <span className="flex items-baseline justify-between gap-1 text-xs font-bold text-gray-400">
            <span className="truncate">{g.xp.goalMet ? t('objetivo cumplido') : t('XP de hoy')}</span>
            <span className="figure text-sm tabular-nums text-gray-100" data-xp-target>
              {g.xp.today}/{g.goal}
            </span>
          </span>
          <GlowBar value={goalPct} color={g.xp.goalMet ? 'var(--color-ok)' : 'var(--color-brand)'} />
        </button>
      </div>

      {next ? (
        <div className="g-next space-y-3" data-testid="home-next" data-tour="home-next">
          <p className="min-w-0 px-1">
            <span className="block truncate text-xs font-bold uppercase tracking-wide text-gray-400">{next.eyebrow}</span>
            <span className="block truncate font-display text-lg font-extrabold leading-tight">{next.title}</span>
          </p>
          <GameButton icon={next.icon} className="w-full text-lg" onClick={next.go}>
            <span data-testid="home-continue">{t('Continuar')}</span>
          </GameButton>
        </div>
      ) : (
        <div className="h-[86px] animate-pulse rounded-[var(--radius-card)] bg-gray-800" aria-hidden="true" />
      )}
    </section>
  )
}
