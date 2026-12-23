import { resumeOf, type Resume } from './resume'
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'
import { LESSONS } from '../../content/lessons'
import { LEVELS } from '../../lib/levels'
import Icon from '../../ui/Icon'
import { XP } from '../../lib/xp'
import { PillarTile } from './visual'
import { PILLAR_LOOK, PILLAR_NAMES, heroGlow, pillarInk, pillarSoft } from './look'
import Coach from '../../ui/Coach'
import { IconTabs } from '../../ui/kit'
import PracticeList from './PracticeList'
import { PRACTICES, usePracticeStatus } from './practices'
import { searchLessons } from '../../lib/lessonSearch'
import { themeName } from '../../lib/puzzles'
import { t } from '../../i18n'
import { GlossaryList } from '../glossary/Glossary'
import { MastersList } from '../masters/MastersPage'
import LessonPath from './LessonPath'
import { MemoryStrip } from '../recall/MemoryCard'
import RichIcon from '../../ui/RichIcon'

type LessonTab = 'course' | 'practices' | 'masters'

/** Pestañas de Lecciones: el curso, las prácticas jugables (NEW-002) y las partidas de maestros (NEW-010). */
export default function LessonList({
  onOpen,
  level,
  tab = 'course',
  onTab,
  onOpenPractice,
  onOpenMaster,
  list = false,
  onList,
  onBoss,
  onRepair,
  onReview,
}: {
  onOpen: (id: string) => void
  level: number
  /** Vista secundaria: lista por pilares en vez del camino (Diversión F4). */
  list?: boolean
  onList?: (list: boolean) => void
  onBoss?: (unitId: string) => void
  onRepair?: (lessonId: string) => void
  /** Diversión F6: tanda de repaso (franja de memoria sobre el mapa). */
  onReview?: () => void
  tab?: LessonTab
  onTab?: (tab: LessonTab) => void
  onOpenPractice?: (id: string) => void
  onOpenMaster?: (id: string) => void
}) {
  const { cards, now } = usePracticeStatus()
  const due = cards ? PRACTICES.filter((p) => (cards.get(p.id) ?? Infinity) <= now).length : 0
  const tabs = onTab && PRACTICES.length > 0 && (
    <IconTabs<LessonTab>
      items={[
        { id: 'course', label: t('Curso'), icon: 'lessons' },
        { id: 'practices', label: t('Prácticas'), icon: 'swords', badge: due || undefined },
        ...(onOpenMaster ? [{ id: 'masters' as const, label: t('Maestros'), icon: 'crown' as const }] : []),
      ]}
      active={tab}
      onPick={onTab}
      color="var(--color-endgames)"
      label={t('Lecciones')}
    />
  )
  if (tab === 'practices' && onOpenPractice)
    return (
      <div className="space-y-5">
        <h1 className="page-title">{t('Lecciones')}</h1>
        {tabs}
        <PracticeList onOpen={onOpenPractice} />
      </div>
    )
  if (tab === 'masters' && onOpenMaster)
    return (
      <div className="space-y-5">
        <h1 className="page-title">{t('Lecciones')}</h1>
        {tabs}
        <MastersList onOpen={onOpenMaster} />
      </div>
    )
  return <CourseList onOpen={onOpen} level={level} tabs={tabs} list={list || !onBoss} onList={onBoss && onList} onBoss={onBoss} onRepair={onRepair} onReview={onReview} />
}

/**
 * El curso de un nivel: el camino por unidades (Diversión F4) o, como vista secundaria, la lista por pilares con la
 * siguiente destacada. El buscador y el glosario valen para las dos.
 */
function CourseList({
  onOpen,
  level,
  tabs,
  list,
  onList,
  onBoss,
  onRepair,
  onReview,
}: {
  onOpen: (id: string) => void
  level: number
  tabs: React.ReactNode
  list: boolean
  onList?: (list: boolean) => void
  onBoss?: (unitId: string) => void
  onRepair?: (lessonId: string) => void
  /** Diversión F6: tanda de repaso (franja de memoria sobre el mapa). */
  onReview?: () => void
}) {
  const [done, setDone] = useState<Set<string>>(new Set())
  const [lv, setLv] = useState(level)
  const [pillar, setPillar] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [gloss, setGloss] = useState(false)
  useEffect(() => {
    db.lessons.toArray().then((ls) => setDone(new Set(ls.filter((l) => l.completedAt).map((l) => l.lessonId))))
  }, [])
  const order = Object.keys(PILLAR_NAMES)
  const ofLevel = LESSONS.filter((l) => l.level === lv).sort((a, b) => order.indexOf(a.pillar) - order.indexOf(b.pillar))
  const pillars = Object.keys(PILLAR_NAMES).filter((p) => ofLevel.some((l) => l.pillar === p))
  const shown = pillar ? ofLevel.filter((l) => l.pillar === pillar) : ofLevel
  const doneCount = ofLevel.filter((l) => done.has(l.id)).length
  const pct = ofLevel.length ? Math.round((doneCount / ofLevel.length) * 100) : 0
  const nextUp = ofLevel.find((l) => !done.has(l.id))
  const R = 22
  const C = 2 * Math.PI * R
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h1 className="page-title">{t('Lecciones')}</h1>
        <div
          className="flex items-center gap-2.5"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t('Lecciones completadas del nivel')}
        >
          <span className="text-right leading-tight">
            <span className="figure block text-lg tabular-nums">
              {doneCount}
              <span className="text-sm text-gray-400">/{ofLevel.length}</span>
            </span>
            <span className="block text-xs text-gray-400">{LEVELS.find((l) => l.id === lv)?.name}</span>
          </span>
          <svg width="52" height="52" viewBox="0 0 52 52" className="-rotate-90" aria-hidden="true">
            <circle cx="26" cy="26" r={R} fill="none" strokeWidth="6" className="stroke-gray-700" />
            <circle
              cx="26"
              cy="26"
              r={R}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct / 100)}
              className={`transition-[stroke-dashoffset] duration-700 ${pct === 100 ? 'stroke-ok' : 'stroke-brand'}`}
            />
          </svg>
        </div>
      </div>
      {tabs}
      <div className="flex items-center gap-2" data-tour="lesson-search">
        <div className="min-w-0 flex-1">
          <SearchBox value={query} onChange={setQuery} placeholder={gloss ? t('Buscar en el glosario') : undefined} />
        </div>
        {onList && (
          <button
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gray-800 shadow-[var(--shadow-card)] transition-[background-color,transform] hover:bg-gray-700 active:scale-90"
            aria-label={list ? t('Ver el camino') : t('Ver como lista')}
            title={list ? t('Ver el camino') : t('Ver como lista')}
            data-testid="course-view-toggle"
            onClick={() => onList(!list)}
          >
            {list ? <RichIcon name="map" color="var(--color-brand)" size={26} /> : <Icon name="lessons" size={24} />}
          </button>
        )}
        <button
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-full shadow-[var(--shadow-card)] transition-[background-color,transform] active:scale-90 ${gloss ? 'bg-calc text-gray-900' : 'bg-gray-800 text-calc hover:bg-gray-700'}`}
          aria-pressed={gloss}
          aria-label={t('Glosario')}
          title={t('Glosario')}
          onClick={() => setGloss(!gloss)}
        >
          <Icon name="book" size={24} />
        </button>
      </div>
      {gloss ? (
        <GlossaryList query={query} onLesson={onOpen} />
      ) : query.trim() ? (
        <>
          <GlossaryList query={query} limit={4} onLesson={onOpen} />
          <SearchResults query={query} done={done} onOpen={onOpen} />
        </>
      ) : (
        <>
      <div className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap sm:gap-2" role="group" aria-label={t('Nivel')}>
        {LEVELS.map((l) => (
          <button
            key={l.id}
            className="chip justify-center px-2 sm:px-3.5"
            aria-pressed={lv === l.id}
            aria-label={`${l.id}. ${l.name}`}
            title={l.name}
            onClick={() => {
              setLv(l.id)
              setPillar(null)
            }}
          >
            <span className="figure">{l.id}</span>
            <span className="hidden sm:inline">{l.name}</span>
          </button>
        ))}
      </div>
      {!list && onBoss && onRepair ? (
        <>
          {onReview && <MemoryStrip onRecall={onReview} />}
          <LessonPath key={lv} level={lv} onOpen={onOpen} onBoss={onBoss} onRepair={onRepair} />
        </>
      ) : (
        <>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t('Pilar')}>
        <button className="chip shrink-0" aria-pressed={pillar === null} onClick={() => setPillar(null)}>
          {t('Todos')} <span className="opacity-80">{ofLevel.length}</span>
        </button>
        {pillars.map((p) => {
          const look = PILLAR_LOOK[p] ?? PILLAR_LOOK.TAC
          return (
            <button key={p} className="chip shrink-0" aria-pressed={pillar === p} onClick={() => setPillar(p)}>
              <span style={{ color: look.color }}>
                <RichIcon name={look.rich} color={look.color} size={18} />
              </span>
              {PILLAR_NAMES[p]} <span className="opacity-80">{ofLevel.filter((l) => l.pillar === p).length}</span>
            </button>
          )
        })}
      </div>
      {nextUp && !pillar && <NextUp lesson={nextUp} onOpen={() => onOpen(nextUp.id)} />}
      {!nextUp && ofLevel.length > 0 && (
        <div className="flex items-center gap-3 rounded-[20px] bg-ok-soft p-4 animate-pop">
          <Coach mood="celebra" size={56} />
          <p className="font-display text-xl font-bold">{t('¡Nivel {level} completado!', { level: lv })}</p>
        </div>
      )}
      {pillars
        .filter((p) => !pillar || p === pillar)
        .map((p) => {
          const list = shown.filter((l) => l.pillar === p)
          const look = PILLAR_LOOK[p] ?? PILLAR_LOOK.TAC
          const n = list.filter((l) => done.has(l.id)).length
          return (
            <section key={p} aria-labelledby={`pillar-${p}`} className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <PillarTile pillar={p} size={36} />
                <h2 id={`pillar-${p}`} className="text-lg">
                  {PILLAR_NAMES[p]}
                </h2>
                <span className="ml-auto flex items-center gap-2 text-sm text-gray-400 tabular-nums">
                  <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-gray-700 min-[360px]:block" aria-hidden="true">
                    <span className={`block h-full rounded-full ${look.bg}`} style={{ width: `${(n / list.length) * 100}%` }} />
                  </span>
                  {t('{done} de {total}', { done: n, total: list.length })}
                </span>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((l, k) => {
                  const isDone = done.has(l.id)
                  const isNext = l.id === nextUp?.id
                  return (
                    <li key={l.id}>
                      <button
                        className={`card flex h-full w-full items-center gap-3 p-3 text-left transition-[background-color,transform] hover:bg-gray-700 active:scale-[0.98] sm:p-3 ${isDone ? 'opacity-80' : ''}`}
                        style={isNext ? { boxShadow: `inset 0 0 0 2px ${look.color}, var(--shadow-card)` } : undefined}
                        onClick={() => onOpen(l.id)}
                      >
                        <span
                          className={`figure grid h-10 w-10 shrink-0 place-items-center rounded-full tabular-nums ${isDone ? 'bg-ok text-gray-900' : isNext ? `${look.bg} text-gray-900` : ''}`}
                          style={isDone || isNext ? undefined : { color: pillarInk(look.color), background: pillarSoft(look.color) }}
                          aria-label={isDone ? t('Completada') : undefined}
                          role={isDone ? 'img' : undefined}
                        >
                          {isDone ? <Icon name="check" size={18} /> : k + 1}
                        </span>
                        <span className="min-w-0 flex-1 font-semibold leading-snug">{l.title}</span>
                        {isNext && (
                          <span style={{ color: look.color }}>
                            <Icon name="play" size={18} />
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
        </>
      )}
        </>
      )}
    </div>
  )
}

/** MEJ-010: campo de búsqueda de lecciones (título, tema o id). */
function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true">
        <Icon name="search" size={20} />
      </span>
      <input
        type="search"
        className="min-h-12 w-full rounded-full bg-gray-800 pl-11 pr-11 [&::-webkit-search-cancel-button]:appearance-none text-[16px] font-semibold text-gray-100 shadow-[var(--shadow-card)] outline-none placeholder:font-normal placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-brand"
        placeholder={placeholder ?? t('Buscar lección o tema')}
        aria-label={t('Buscar lección')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onChange('')}
      />
      {value && (
        <button className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-gray-300 hover:bg-gray-700" aria-label={t('Borrar búsqueda')} onClick={() => onChange('')}>
          <Icon name="close" size={18} />
        </button>
      )}
    </div>
  )
}

function SearchResults({ query, done, onOpen }: { query: string; done: Set<string>; onOpen: (id: string) => void }) {
  const hits = searchLessons(LESSONS, query, (p) => PILLAR_NAMES[p] ?? p, themeName).slice(0, 40)
  if (!hits.length)
    return (
      <div className="flex items-center gap-3 rounded-[20px] bg-gray-800 p-4" role="status">
        <Coach mood="piensa" size={56} />
        <p className="font-semibold text-gray-300">{t('Ninguna lección con «{q}».', { q: query.trim() })}</p>
      </div>
    )
  return (
    <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3" aria-label={t('{n} lecciones', { n: hits.length })}>
      {hits.map((l) => {
        const isDone = done.has(l.id)
        return (
          <li key={l.id}>
            <button className="card flex h-full w-full items-center gap-3 p-3 text-left transition-[background-color,transform] hover:bg-gray-700 active:scale-[0.98] sm:p-3" onClick={() => onOpen(l.id)}>
              <PillarTile pillar={l.pillar} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-snug">{l.title}</span>
                <span className="block text-xs text-gray-400">
                  {t('Nivel {level}', { level: l.level })} · {PILLAR_NAMES[l.pillar]}
                </span>
              </span>
              {isDone && (
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ok text-gray-900" role="img" aria-label={t('Completada')}>
                  <Icon name="check" size={15} />
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Tarjeta héroe «Tu siguiente lección»: noche índigo con el brillo y el glifo del pilar. */
function NextUp({ lesson, onOpen }: { lesson: (typeof LESSONS)[number]; onOpen: () => void }) {
  const look = PILLAR_LOOK[lesson.pillar] ?? PILLAR_LOOK.TAC
  // MEJ-012: si ya la empezaste, «Continuar: paso 4 de 9».
  const [resume, setResume] = useState<Resume | null>(null)
  useEffect(() => {
    void resumeOf(lesson.id).then(setResume, () => {})
  }, [lesson.id])
  return (
    <button
      className="relative flex w-full items-center gap-4 overflow-hidden rounded-[var(--radius-lg)] bg-brand-field p-5 text-left text-white shadow-[var(--shadow-card)] transition-transform animate-rise active:scale-[0.99]"
      style={{ backgroundImage: heroGlow(look.color) }}
      onClick={onOpen}
    >
      <span className="pointer-events-none absolute -bottom-6 -right-4 opacity-25" style={{ color: look.color }} aria-hidden="true">
        <RichIcon name={look.rich} color={look.color} size={140} />
      </span>
      <Coach mood="explica" size={60} className="relative hidden min-[360px]:block" />
      <span className="relative min-w-0 flex-1">
        <span className="eyebrow block !text-white/75">
          {resume ? t('Continuar: paso {step} de {total}', { step: resume.step, total: resume.total }) : t('Tu siguiente lección')}
        </span>
        <span className="mt-0.5 block font-display text-2xl font-bold leading-tight">{lesson.title}</span>
        <span className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold">
          <span className="rounded-full px-2.5 py-0.5 text-gray-900" style={{ background: look.color }}>
            {PILLAR_NAMES[lesson.pillar]}
          </span>
          <span className="text-[#c6f432]">+{XP.lesson} XP</span>
        </span>
      </span>
      <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand text-on-brand shadow-[0_4px_0_var(--color-brand-shade)]">
        <Icon name="play" size={26} />
      </span>
    </button>
  )
}
