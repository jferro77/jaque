import { useEffect, useState } from 'react'
import { db } from '../../lib/db'
import { LESSONS } from '../../content/lessons'
import { LEVELS } from '../../lib/levels'
import Icon from '../../ui/Icon'
import { XP } from '../../lib/xp'
import { PillarTile } from './visual'
import { PILLAR_LOOK } from './look'
import { PILLAR_NAMES } from './look'
import { t } from '../../i18n'

/** Lista de lecciones por nivel y pilar, con la siguiente destacada. */
export default function LessonList({ onOpen, level }: { onOpen: (id: string) => void; level: number }) {
  const [done, setDone] = useState<Set<string>>(new Set())
  const [lv, setLv] = useState(level)
  const [pillar, setPillar] = useState<string | null>(null)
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
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">{t('Lecciones')}</h1>
        </div>
        <div className="min-w-[220px] flex-1 sm:max-w-xs">
          <div className="flex justify-between text-sm">
            <span className="text-gray-300">{t('Tu avance en el nivel {level}', { level: lv })}</span>
            <span className="font-semibold tabular-nums">
              {t('{done} de {total}', { done: doneCount, total: ofLevel.length })}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-700" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('Lecciones completadas del nivel')}>
            <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('Nivel')}>
        {LEVELS.map((l) => (
          <button
            key={l.id}
            className="chip"
            aria-pressed={lv === l.id}
            onClick={() => {
              setLv(l.id)
              setPillar(null)
            }}
          >
            <span className="figure">{l.id}</span> {l.name}
          </button>
        ))}
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t('Pilar')}>
        <button className="chip shrink-0" aria-pressed={pillar === null} onClick={() => setPillar(null)}>
          {t('Todos')} <span className="opacity-80">{ofLevel.length}</span>
        </button>
        {pillars.map((p) => (
          <button key={p} className="chip shrink-0" aria-pressed={pillar === p} onClick={() => setPillar(p)}>
            {PILLAR_NAMES[p]} <span className="opacity-80">{ofLevel.filter((l) => l.pillar === p).length}</span>
          </button>
        ))}
      </div>
      {nextUp && !pillar && (
        <button
          className={`relative flex w-full items-center gap-4 overflow-hidden rounded-[20px] bg-gradient-to-br ${(PILLAR_LOOK[nextUp.pillar] ?? PILLAR_LOOK.TAC).grad} p-5 text-left text-white shadow-lg transition-transform active:scale-[0.99]`}
          onClick={() => onOpen(nextUp.id)}
        >
          <span className="pointer-events-none absolute -right-6 -top-8 text-[130px] opacity-20" aria-hidden="true">
            {(PILLAR_LOOK[nextUp.pillar] ?? PILLAR_LOOK.TAC).emoji}
          </span>
          <span className="relative min-w-0 flex-1">
            <span className="block text-sm font-bold uppercase tracking-wide text-white/85">{t('Tu siguiente lección')}</span>
            <span className="mt-0.5 block font-display text-2xl font-extrabold leading-tight">{nextUp.title}</span>
            <span className="mt-1 block text-sm text-white/85">{PILLAR_NAMES[nextUp.pillar]} · +{XP.lesson} XP</span>
          </span>
          <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-gray-900 shadow-lg">
            <Icon name="play" size={26} />
          </span>
        </button>
      )}
      {pillars
        .filter((p) => !pillar || p === pillar)
        .map((p) => {
          const list = shown.filter((l) => l.pillar === p)
          const look = PILLAR_LOOK[p] ?? PILLAR_LOOK.TAC
          return (
            <section key={p} aria-labelledby={`pillar-${p}`} className="space-y-2">
              <div className="flex items-center gap-2.5">
                <PillarTile pillar={p} size={36} />
                <h2 id={`pillar-${p}`} className="text-lg">
                  {PILLAR_NAMES[p]}
                </h2>
                <span className="ml-auto text-sm text-gray-400 tabular-nums">
                  {t('{done} de {total}', { done: list.filter((l) => done.has(l.id)).length, total: list.length })}
                </span>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((l, k) => {
                  const isDone = done.has(l.id)
                  return (
                    <li key={l.id}>
                      <button
                        className={`card flex h-full w-full items-center gap-3 p-3 text-left transition-[background-color,transform] hover:bg-gray-700 active:scale-[0.98] sm:p-3 ${l.id === nextUp?.id ? 'ring-2 ring-brand' : ''}`}
                        onClick={() => onOpen(l.id)}
                      >
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-black tabular-nums ${isDone ? 'bg-ok text-gray-900' : `bg-gradient-to-br ${look.grad} text-white`}`}
                          aria-label={isDone ? t('Completada') : undefined}
                          role={isDone ? 'img' : undefined}
                        >
                          {isDone ? <Icon name="check" size={18} /> : k + 1}
                        </span>
                        <span className="min-w-0 flex-1 font-semibold leading-snug">{l.title}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
    </div>
  )
}
