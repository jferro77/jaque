import { useEffect, useState } from 'react'
import curriculum from '../../content/curriculum.json'
import { db } from '../../lib/db'
import { PILLAR_NAMES } from '../../lib/insights'
import { lessonMap, MASTERY, ratingCurve, themeMastery, type RatingCurve, type ThemeStat } from '../../lib/learning'
import { LEVELS } from '../../lib/levels'
import { themeName } from '../../lib/puzzles'
import { PillarTile } from '../lessons/visual'
import { PILLAR_LOOK, pillarSoft } from '../lessons/look'
import { currentLevel } from '../plan/level'
import { available } from '../plan/todayPlan'
import { t } from '../../i18n'
import Icon from '../../ui/Icon'
import { GlyphTile } from '../../ui/kit'

const PILLARS = Object.keys(PILLAR_NAMES)

interface Data {
  curve: RatingCurve | null
  mastered: ThemeStat[]
  learning: ThemeStat[]
  map: ReturnType<typeof lessonMap>
  level: number
  lessonsDone: number
}

/** Progreso: lo aprendido, no solo la racha (M-14): rating de puzzles, temas que dominas y mapa de lecciones. */
export default function LearningProgress() {
  const [d, setD] = useState<Data | null>(null)
  useEffect(() => {
    let alive = true
    Promise.all([db.puzzleAttempts.toArray(), db.lessons.toArray(), currentLevel()]).then(([att, lessons, lv]) => {
      if (!alive) return
      const done = new Set(lessons.filter((l) => l.completedAt).map((l) => l.lessonId))
      setD({
        curve: ratingCurve(att),
        ...themeMastery(att),
        map: lessonMap(curriculum, done, available, PILLARS),
        level: lv.level.id,
        lessonsDone: done.size,
      })
    })
    return () => {
      alive = false
    }
  }, [])
  if (!d) return <section className="card h-48 animate-pulse" aria-busy="true" />
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2" aria-label={t('Lo que has aprendido')} data-testid="learning-progress">
      <RatingCard curve={d.curve} />
      <ThemesCard mastered={d.mastered} learning={d.learning} />
      <LessonMapCard map={d.map} level={d.level} done={d.lessonsDone} />
    </section>
  )
}

function RatingCard({ curve }: { curve: RatingCurve | null }) {
  return (
    <div className="card space-y-3">
      <h2 className="flex items-center gap-2 text-lg"><GlyphTile icon="puzzles" color="var(--color-tactics)" size={32} /> {t('Rating de puzzles')}</h2>
      {!curve || curve.points.length < 2 ? (
        <p className="text-sm text-gray-400">{t('Resuelve puzzles con rating para ver cómo sube tu curva.')}</p>
      ) : (
        <>
          <div className="flex items-end gap-3">
            <span className="figure text-5xl leading-none tabular-nums">{curve.current}</span>
            {curve.delta30 !== null && curve.delta30 !== 0 && (
              <span className={`mb-1 rounded-full px-2 py-0.5 text-sm font-bold ${curve.delta30 > 0 ? 'bg-ok/20 text-ok' : 'bg-coral/20 text-coral'}`}>
                {curve.delta30 > 0 ? '▲' : '▼'} {Math.abs(curve.delta30)} <span className="font-semibold opacity-80">{t('en 30 días')}</span>
              </span>
            )}
          </div>
          <Sparkline points={curve.points.map((p) => p.rating)} />
        </>
      )}
    </div>
  )
}

/** Curva sencilla (área) del rating. */
function Sparkline({ points }: { points: number[] }) {
  const W = 300
  const H = 80
  const min = Math.min(...points) - 20
  const max = Math.max(...points) + 20
  const x = (i: number) => (i / (points.length - 1)) * W
  const y = (v: number) => H - ((v - min) / (max - min)) * H
  const line = points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-20 w-full" preserveAspectRatio="none" role="img" aria-label={t('Rating de {from} a {to}', { from: points[0], to: points.at(-1) ?? points[0] })}>
      <path d={`${line} L${W},${H} L0,${H} Z`} fill="var(--color-brand)" opacity="0.18" />
      <path d={line} fill="none" stroke="var(--color-brand)" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={x(points.length - 1)} cy={y(points.at(-1)!)} r="4" fill="var(--color-brand)" />
    </svg>
  )
}

function ThemesCard({ mastered, learning }: { mastered: ThemeStat[]; learning: ThemeStat[] }) {
  const pct = (s: ThemeStat) => Math.round((s.solved / s.total) * 100)
  return (
    <div className="card space-y-3">
      <h2 className="flex items-center gap-2 text-lg"><GlyphTile icon="target" color="var(--color-middlegame)" size={32} /> {t('Temas que ya dominas')}</h2>
      {mastered.length === 0 && learning.length === 0 ? (
        <p className="text-sm text-gray-400">{t('Resuelve {n} puzzles de un tema para saber si lo dominas.', { n: MASTERY.minAttempts })}</p>
      ) : (
        <>
          {mastered.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {mastered.slice(0, 10).map((s) => (
                <li key={s.theme} className="flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1 text-sm font-bold text-ok" title={t('{done} de {total}', { done: s.solved, total: s.total })}>
                  <Icon name="check" size={14} /> <span className="text-gray-100">{themeName(s.theme)}</span>
                  <span className="text-xs tabular-nums opacity-80">{pct(s)} %</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400">{t('Aún ninguno: el primero llega con un {pct} % de aciertos.', { pct: Math.round(MASTERY.rate * 100) })}</p>
          )}
          {learning.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400">{t('En camino')}</p>
              {learning.slice(0, 4).map((s) => (
                <div key={s.theme} className="flex items-center gap-2 text-sm">
                  <span className="w-36 shrink-0 truncate">{themeName(s.theme)}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-700">
                    <span className="block h-full rounded-full bg-[var(--color-strategy)]" style={{ width: `${(pct(s) / (MASTERY.rate * 100)) * 100}%` }} />
                  </span>
                  <span className="w-10 text-right text-xs tabular-nums text-gray-400">{pct(s)} %</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function LessonMapCard({ map, level, done }: { map: ReturnType<typeof lessonMap>; level: number; done: number }) {
  return (
    <div className="card space-y-3 md:col-span-2">
      <h2 className="flex items-center gap-2 text-lg">
        <GlyphTile icon="lessons" color="var(--color-endgames)" size={32} /> {t('Mapa de lecciones')} <span className="ml-auto text-sm font-semibold text-gray-400 tabular-nums">{t('{n} hechas', { n: done })}</span>
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[280px] border-separate border-spacing-1 text-center text-xs">
          <thead>
            <tr>
              <th className="w-16" />
              {PILLARS.map((p) => (
                <th key={p} scope="col" className="font-normal" title={PILLAR_NAMES[p as keyof typeof PILLAR_NAMES]}>
                  <span className="sr-only">{PILLAR_NAMES[p as keyof typeof PILLAR_NAMES]}</span>
                  <span className="mx-auto block w-fit">
                    <PillarTile pillar={p} size={26} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {map.map((row) => (
              <tr key={row.level}>
                <th scope="row" className={`text-left text-[11px] font-bold leading-tight ${row.level === level ? 'text-brand' : 'text-gray-400'}`}>
                  {LEVELS.find((l) => l.id === row.level)?.name}
                </th>
                {row.cells.map((c) => {
                  const full = c.total > 0 && c.done === c.total
                  return (
                    <td key={c.pillar} className="p-0">
                      <span
                        className={`relative block h-9 overflow-hidden rounded-[8px] ${c.total ? 'bg-gray-900' : 'bg-gray-900/40'} ${row.level === level ? 'ring-1 ring-brand/50' : ''}`}
                        title={`${PILLAR_NAMES[c.pillar as keyof typeof PILLAR_NAMES]}: ${t('{done} de {total}', { done: c.done, total: c.total })}`}
                      >
                        <span className="absolute inset-x-0 bottom-0" style={{ height: c.total ? `${(c.done / c.total) * 100}%` : 0, background: full ? PILLAR_LOOK[c.pillar]?.color : pillarSoft(PILLAR_LOOK[c.pillar]?.color ?? 'var(--color-brand)', 55) }} />
                        <span className={`relative grid h-full place-items-center font-bold tabular-nums ${full ? 'text-gray-900' : 'text-gray-200'}`}>
                          {c.total ? full ? <Icon name="check" size={16} /> : `${c.done}/${c.total}` : '·'}
                        </span>
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
