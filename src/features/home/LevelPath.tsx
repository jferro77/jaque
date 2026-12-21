import { useEffect, useState } from 'react'
import { getSetting, setSetting } from '../../lib/db'
import { LEVELS } from '../../lib/levels'
import type { PathProgress, ReqId } from '../../lib/levelPath'
import { loadLevelPath } from './levelPathData'
import { REVIEWS_EVENT } from '../review/analysisQueue'
import { SYNCED_EVENT } from '../account/syncStore'
import { XP_EVENT } from '../gamification/store'
import { celebrate } from '../../ui/celebrate'
import Coach from '../../ui/Coach'
import Icon, { type IconName } from '../../ui/Icon'
import { TileGlyph } from '../../ui/kit'
import { t } from '../../i18n'

export interface LevelPathNav {
  onLessons: () => void
  onPractices: () => void
  onPuzzles: () => void
  onGames: () => void
  onRepertoire: () => void
  onPlacement: () => void
}

const LOOK: Record<ReqId, { icon: IconName; color: string; label: string }> = {
  lessons: { icon: 'lessons', color: 'var(--color-brand)', label: t('Lecciones') },
  practices: { icon: 'crown', color: 'var(--color-endgames)', label: t('Finales') },
  puzzles: { icon: 'puzzles', color: 'var(--color-tactics)', label: t('Puzzles') },
  games: { icon: 'games', color: 'var(--color-analysis)', label: t('Partidas') },
  repertoire: { icon: 'openings', color: 'var(--color-openings)', label: t('Repertorio') },
}

/** Qué falta, dicho corto, para el título accesible de cada anillo. */
function reqTitle(id: ReqId, value: number, goal: number): string {
  switch (id) {
    case 'lessons':
      return t('Lecciones del nivel: {value} de {goal}', { value, goal })
    case 'practices':
      return t('Prácticas de finales superadas: {value} de {goal}', { value, goal })
    case 'puzzles':
      return t('Rating de puzzles: {value}, objetivo {goal}', { value, goal })
    case 'games':
      return t('Partidas analizadas: {value} de {goal}', { value, goal })
    case 'repertoire':
      return t('Líneas del repertorio aprendidas: {value} de {goal}', { value, goal })
  }
}

/** Ruta del nivel (NEW-005): un anillo por requisito; tocarlo lleva a lo que falta. */
export default function LevelPath({ nav }: { nav: LevelPathNav }) {
  const [p, setP] = useState<PathProgress | null>(null)
  useEffect(() => {
    let live = true
    const load = () => loadLevelPath().then((x) => live && setP(x), () => {})
    load()
    const evs = [REVIEWS_EVENT, SYNCED_EVENT, XP_EVENT]
    evs.forEach((e) => window.addEventListener(e, load))
    return () => {
      live = false
      evs.forEach((e) => window.removeEventListener(e, load))
    }
  }, [])
  // Celebración una sola vez por nivel completado.
  useEffect(() => {
    if (!p?.complete) return
    const key = `levelPathDone:${p.level}`
    void getSetting<boolean>(key, false).then(async (seen) => {
      if (seen) return
      await setSetting(key, true)
      const name = LEVELS.find((l) => l.id === p.level)?.name ?? ''
      celebrate({
        title: t('¡Nivel {level} completado!', { level: p.level }),
        subtitle: name,
        icon: 'trophy',
        action: { label: t('Prueba de nivel'), view: { name: 'placement' } },
      })
    })
  }, [p])

  if (!p) return <section className="card h-36 animate-pulse" aria-busy="true" />
  if (!p.reqs.length) return null
  const go: Record<ReqId, () => void> = {
    lessons: nav.onLessons,
    practices: nav.onPractices,
    puzzles: nav.onPuzzles,
    games: nav.onGames,
    repertoire: nav.onRepertoire,
  }
  return (
    <section className="card space-y-3" aria-labelledby="level-path-title" data-testid="level-path">
      <div className="flex items-center gap-2">
        <h2 id="level-path-title" className="eyebrow flex-1">
          {t('Ruta del nivel {level}', { level: p.level })}
        </h2>
        <span className="figure text-lg tabular-nums" aria-label={t('{met} de {n} cumplidos', { met: p.met, n: p.reqs.length })}>
          <span className={p.complete ? 'text-ok' : ''}>{p.met}</span>
          <span className="text-gray-400">/{p.reqs.length}</span>
        </span>
      </div>
      {p.complete && (
        <div className="flex items-center gap-3 rounded-[18px] bg-ok-soft p-3 animate-pop">
          <Coach mood="celebra" size={48} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-bold leading-tight">{t('¡Nivel completado!')}</p>
            <button className="mt-1 text-sm font-semibold underline" onClick={nav.onPlacement}>
              {t('Prueba de nivel')}
            </button>
          </div>
        </div>
      )}
      <ul className="grid grid-cols-5 gap-1" style={{ gridTemplateColumns: `repeat(${p.reqs.length}, minmax(0, 1fr))` }}>
        {p.reqs.map((r) => {
          const look = LOOK[r.id]
          const isNext = p.next?.id === r.id
          return (
            <li key={r.id}>
              <button
                className="flex w-full flex-col items-center gap-1 rounded-[14px] py-1.5 transition-transform hover:bg-gray-700/50 active:scale-95"
                onClick={go[r.id]}
                title={r.provisional ? t('Rating de puzzles provisional: resuelve más puzzles') : reqTitle(r.id, r.value, r.goal)}
                aria-label={`${r.provisional ? t('Rating de puzzles provisional: resuelve más puzzles') : reqTitle(r.id, r.value, r.goal)}${r.met ? ` · ${t('cumplido')}` : ''}`}
                data-testid={`level-req-${r.id}`}
              >
                <Ring ratio={r.ratio} color={look.color} met={r.met} pulse={isNext}>
                  <TileGlyph icon={look.icon} color={look.color} size={30} />
                </Ring>
                <span className="figure text-[13px] leading-none tabular-nums">
                  {r.id === 'puzzles' ? (r.provisional ? '?' : r.value) : `${Math.min(r.value, r.goal)}/${r.goal}`}
                </span>
                <span className="text-xs leading-none text-gray-400">{look.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Anillo de progreso con el glifo dentro; cumplido → relleno y ✓. */
function Ring({ ratio, color, met, pulse, children }: { ratio: number; color: string; met: boolean; pulse: boolean; children: React.ReactNode }) {
  const R = 22
  const C = 2 * Math.PI * R
  return (
    <span className={`relative grid h-14 w-14 place-items-center ${pulse ? 'animate-pop' : ''}`}>
      <svg viewBox="0 0 52 52" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="26" cy="26" r={R} fill={met ? `color-mix(in srgb, ${color} 22%, transparent)` : 'none'} stroke="var(--color-gray-700)" strokeWidth="5" />
        <circle cx="26" cy="26" r={R} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - ratio)} className="transition-[stroke-dashoffset] duration-500" />
      </svg>
      <span style={{ color: met ? color : undefined }} className={met ? '' : 'text-gray-300'}>
        {children}
      </span>
      {met && (
        <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-ok text-gray-900 shadow">
          <Icon name="check" size={12} />
        </span>
      )}
    </span>
  )
}
