import { useEffect, useState } from 'react'
import { db, getSetting, setSetting } from '../../lib/db'
import { strengthHistory, type Strength, type StrengthPoint } from '../../lib/strength'
import LevelChart from './LevelChart'
import Icon from '../../ui/Icon'
import { GAMES_EVENT } from '../account/links'
import { SYNCED_EVENT } from '../account/syncStore'
import { useLinkedAccounts } from '../account/useLinkedAccounts'
import { currentLevel, loadGamePerformances, SOURCE_TEXT, type LevelSource } from '../plan/level'
import type { LEVELS } from '../../lib/levels'

type Level = (typeof LEVELS)[number]
import { REVIEWS_EVENT } from '../review/analysisQueue'
import { t } from '../../i18n'

const CONFIDENCE: Record<Strength['confidence'], string> = {
  baja: t('Orientativo: afina con más partidas'),
  media: t('Bastante fiable'),
  alta: t('Muy fiable'),
}

/** Inicio: tu nivel estimado a partir de tus partidas, cuentas y puzzles, con el detalle de cada fuente. */
export default function LevelCard({ onPlacement }: { onPlacement: () => void }) {
  const [s, setS] = useState<Strength | null | undefined>(undefined)
  /** Nivel del curso (el mismo que usa el plan): la cifra protagonista (M-01). */
  const [lv, setLv] = useState<{ level: Level; source: LevelSource } | null>(null)
  const [open, setOpen] = useState(false)
  const [history, setHistory] = useState<StrengthPoint[]>([])
  const [goal, setGoal] = useState<number | null>(null)
  const [editGoal, setEditGoal] = useState(false)
  const linked = (useLinkedAccounts()?.length ?? 0) > 0
  /** JQ-032: con cuenta enlazada pero sin partidas no se dice «mientras analizamos tus partidas». */
  const [games, setGames] = useState(0)

  useEffect(() => {
    const load = () => {
      currentLevel().then((c) => {
        setS(c.strength)
        setLv({ level: c.level, source: c.source })
      })
      loadGamePerformances().then((g) => setHistory(strengthHistory(g)))
      getSetting<number | null>('ratingGoal', null).then(setGoal)
      db.games.count().then(setGames)
    }
    load()
    const evs = [GAMES_EVENT, REVIEWS_EVENT, SYNCED_EVENT]
    evs.forEach((e) => window.addEventListener(e, load))
    return () => evs.forEach((e) => window.removeEventListener(e, load))
  }, [])

  if (s === undefined || !lv) return <section className="card h-40 animate-pulse" aria-busy="true" />

  if (s === null)
    return (
      <section className="card space-y-2">
        <p className="eyebrow">{t('Tu nivel')}</p>
        <LevelBadge lv={lv} />
        <p className="text-sm text-gray-400">
          {!linked
            ? t('Afínalo: conecta tu cuenta o haz la prueba (12 puzzles, 5 min).')
            : games > 0
              ? t('Afínalo con la prueba (12 puzzles, 5 min) mientras analizamos tus partidas.')
              : t('Afínalo con la prueba (12 puzzles, 5 min). Tus próximas partidas también cuentan.')}
        </p>
        <button className="btn w-full" onClick={onPlacement}>
          {t('Hacer la prueba de nivel')}
        </button>
      </section>
    )

  const max = Math.max(...s.parts.map((p) => p.rating), s.rating) + 200
  return (
    <section className="card space-y-3" aria-labelledby="level-title">
      <p id="level-title" className="eyebrow">
        {t('Tu nivel')}
      </p>
      <LevelBadge lv={lv} trend={s.trend} />
      {history.length >= 3 && <LevelChart points={history} level={s.rating} />}
      <GoalBox rating={s.rating} goal={goal} editing={editGoal} onEdit={setEditGoal} onSave={async (g) => {
        await setSetting('ratingGoal', g)
        setGoal(g)
        setEditGoal(false)
      }} />
      <button className="flex w-full items-center justify-between text-sm font-semibold text-brand" aria-expanded={open} onClick={() => setOpen(!open)}>
        {t('¿De dónde sale?')}
        <span className={`transition-transform ${open ? 'rotate-90' : ''}`}>
          <Icon name="arrow" size={16} />
        </span>
      </button>
      {open && (
        <ul className="space-y-2.5">
          <li className="flex items-baseline justify-between gap-2 text-sm">
            <span>
              {t('Fuerza estimada')} <span className="text-gray-400">· {CONFIDENCE[s.confidence].toLowerCase()}</span>
            </span>
            <span className="figure text-lg tabular-nums">≈{s.rating}</span>
          </li>
          {lv.source === 'elegido' && lv.level.id !== s.level.id && (
            <li className="text-xs text-gray-400">
              Has fijado el nivel a mano; por tu fuerza te tocaría {s.level.name}.
            </li>
          )}
          {s.parts.map((p) => (
            <li key={p.label} className="text-sm">
              <div className="flex justify-between gap-2">
                <span>{p.label}</span>
                <span className="font-semibold tabular-nums">≈{p.rating}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-700">
                <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (p.rating / max) * 100)}%` }} />
              </div>
              <p className="mt-0.5 text-xs text-gray-400">{p.detail}</p>
            </li>
          ))}
          <li className="text-xs text-gray-400">{t('Escala de la app (≈ Elo de club). Lichess suele dar unos 300 puntos más.')}</li>
        </ul>
      )}
    </section>
  )
}

/** Nivel del curso (1–5 con nombre): la cifra protagonista de Inicio (M-01). */
function LevelBadge({ lv, trend }: { lv: { level: Level; source: LevelSource }; trend?: number | null }) {
  return (
    <div className="space-y-2.5" data-testid="level-badge">
      <div className="flex items-center gap-3">
        <span className="figure grid h-16 w-16 shrink-0 place-items-center rounded-[18px] bg-brand text-4xl leading-none text-on-brand" aria-hidden="true">
          {lv.level.id}
        </span>
        <span className="min-w-0">
          <span className="block font-display text-2xl font-extrabold leading-tight">{lv.level.name}</span>
          <span className="block text-sm text-gray-400">{t('Nivel {id} de 5', { id: lv.level.id })} · {SOURCE_TEXT[lv.source]}</span>
        </span>
        {trend != null && trend !== 0 && (
          <span className={`ml-auto self-start rounded-full px-2 py-0.5 text-sm font-semibold ${trend > 0 ? 'bg-ok/20 text-ok' : 'bg-coral/20 text-coral'}`} title={t('Tus últimas partidas frente a las anteriores')}>
            {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}
          </span>
        )}
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={`h-2 flex-1 rounded-full ${n <= lv.level.id ? 'bg-brand' : 'bg-gray-700'}`} />
        ))}
      </div>
    </div>
  )
}

/** Objetivo de rating: cuánto falta y una barra desde 400 puntos por debajo del objetivo. */
function GoalBox({
  rating,
  goal,
  editing,
  onEdit,
  onSave,
}: {
  rating: number
  goal: number | null
  editing: boolean
  onEdit: (v: boolean) => void
  onSave: (g: number | null) => void
}) {
  const base = Math.ceil(rating / 100) * 100
  if (editing)
    return (
      <div className="space-y-2 rounded-[12px] bg-gray-900 p-3">
        <p className="text-sm font-semibold">{t('¿A qué nivel quieres llegar?')}</p>
        <div className="flex flex-wrap gap-2">
          {[100, 200, 300, 500].map((d) => (
            <button key={d} className="chip" onClick={() => onSave(base + d)}>
              {base + d}
            </button>
          ))}
          {goal && (
            <button className="chip" onClick={() => onSave(null)}>
              {t('Quitar objetivo')}
            </button>
          )}
        </div>
      </div>
    )
  if (!goal)
    return (
      <button className="btn w-full" onClick={() => onEdit(true)}>
        {t('Ponerte un objetivo')}
      </button>
    )
  const left = goal - rating
  const pct = Math.max(0, Math.min(100, ((rating - (goal - 400)) / 400) * 100))
  return (
    <button className="block w-full rounded-[12px] bg-gray-900 p-3 text-left hover:bg-gray-700" onClick={() => onEdit(true)} aria-label={t('Objetivo {goal}. Cambiar', { goal })}>
      <span className="flex justify-between text-sm">
        <span className="font-semibold">{t('Objetivo: {goal}', { goal })}</span>
        <span className="text-gray-400">{left > 0 ? t('te faltan {left}', { left }) : t('¡conseguido!')}</span>
      </span>
      <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-gray-700">
        <span className={`block h-full rounded-full ${left > 0 ? 'bg-brand' : 'bg-ok'}`} style={{ width: `${left > 0 ? pct : 100}%` }} />
      </span>
    </button>
  )
}
