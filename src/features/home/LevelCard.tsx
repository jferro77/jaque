import { useEffect, useState } from 'react'
import { getSetting, setSetting } from '../../lib/db'
import { strengthHistory, type Strength, type StrengthPoint } from '../../lib/strength'
import LevelChart from './LevelChart'
import Icon from '../../ui/Icon'
import { GAMES_EVENT } from '../account/links'
import { SYNCED_EVENT } from '../account/syncStore'
import { loadGamePerformances, loadStrength } from '../plan/level'
import { REVIEWS_EVENT } from '../review/analysisQueue'

const CONFIDENCE: Record<Strength['confidence'], string> = {
  baja: 'Orientativo: afina con más partidas',
  media: 'Bastante fiable',
  alta: 'Muy fiable',
}

/** Inicio: tu nivel estimado a partir de tus partidas, cuentas y puzzles, con el detalle de cada fuente. */
export default function LevelCard({ onPlacement }: { onPlacement: () => void }) {
  const [s, setS] = useState<Strength | null | undefined>(undefined)
  const [open, setOpen] = useState(false)
  const [history, setHistory] = useState<StrengthPoint[]>([])
  const [goal, setGoal] = useState<number | null>(null)
  const [editGoal, setEditGoal] = useState(false)

  useEffect(() => {
    const load = () => {
      loadStrength().then(setS)
      loadGamePerformances().then((g) => setHistory(strengthHistory(g)))
      getSetting<number | null>('ratingGoal', null).then(setGoal)
    }
    load()
    const evs = [GAMES_EVENT, REVIEWS_EVENT, SYNCED_EVENT]
    evs.forEach((e) => window.addEventListener(e, load))
    return () => evs.forEach((e) => window.removeEventListener(e, load))
  }, [])

  if (s === undefined) return <section className="card h-40 animate-pulse" aria-busy="true" />

  if (s === null)
    return (
      <section className="card space-y-2">
        <p className="eyebrow">Tu nivel</p>
        <p className="text-lg font-semibold">Aún no sabemos cómo juegas</p>
        <p className="text-sm text-gray-400">Conecta tu cuenta o haz la prueba de nivel (12 puzzles, 5 minutos).</p>
        <button className="btn w-full" onClick={onPlacement}>
          Hacer la prueba de nivel
        </button>
      </section>
    )

  const max = Math.max(...s.parts.map((p) => p.rating), s.rating) + 200
  return (
    <section className="card space-y-3" aria-labelledby="level-title">
      <p id="level-title" className="eyebrow">
        Tu nivel estimado
      </p>
      <div className="flex items-end gap-3">
        <span className="figure text-5xl leading-none">≈{s.rating}</span>
        {s.trend !== null && s.trend !== 0 && (
          <span className={`mb-1 rounded-full px-2 py-0.5 text-sm font-semibold ${s.trend > 0 ? 'bg-ok/20 text-ok' : 'bg-coral/20 text-coral'}`} title="Tus últimas partidas frente a las anteriores">
            {s.trend > 0 ? '▲' : '▼'} {Math.abs(s.trend)}
          </span>
        )}
      </div>
      <p>
        <span className="font-semibold">
          Nivel {s.level.id}: {s.level.name}
        </span>
        <span className="block text-sm text-gray-400">{CONFIDENCE[s.confidence]}</span>
      </p>
      {history.length >= 3 && <LevelChart points={history} level={s.rating} />}
      <GoalBox rating={s.rating} goal={goal} editing={editGoal} onEdit={setEditGoal} onSave={async (g) => {
        await setSetting('ratingGoal', g)
        setGoal(g)
        setEditGoal(false)
      }} />
      <button className="flex w-full items-center justify-between text-sm font-semibold text-brand" aria-expanded={open} onClick={() => setOpen(!open)}>
        ¿De dónde sale?
        <span className={`transition-transform ${open ? 'rotate-90' : ''}`}>
          <Icon name="arrow" size={16} />
        </span>
      </button>
      {open && (
        <ul className="space-y-2.5">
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
          <li className="text-xs text-gray-400">Escala de la app (≈ Elo de club). Lichess suele dar unos 300 puntos más.</li>
        </ul>
      )}
    </section>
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
        <p className="text-sm font-semibold">¿A qué nivel quieres llegar?</p>
        <div className="flex flex-wrap gap-2">
          {[100, 200, 300, 500].map((d) => (
            <button key={d} className="chip" onClick={() => onSave(base + d)}>
              {base + d}
            </button>
          ))}
          {goal && (
            <button className="chip" onClick={() => onSave(null)}>
              Quitar objetivo
            </button>
          )}
        </div>
      </div>
    )
  if (!goal)
    return (
      <button className="btn w-full" onClick={() => onEdit(true)}>
        Ponerte un objetivo
      </button>
    )
  const left = goal - rating
  const pct = Math.max(0, Math.min(100, ((rating - (goal - 400)) / 400) * 100))
  return (
    <button className="block w-full rounded-[12px] bg-gray-900 p-3 text-left hover:bg-gray-700" onClick={() => onEdit(true)} aria-label={`Objetivo ${goal}. Cambiar`}>
      <span className="flex justify-between text-sm">
        <span className="font-semibold">Objetivo: {goal}</span>
        <span className="text-gray-400">{left > 0 ? `te faltan ${left}` : '¡conseguido!'}</span>
      </span>
      <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-gray-700">
        <span className={`block h-full rounded-full ${left > 0 ? 'bg-brand' : 'bg-ok'}`} style={{ width: `${left > 0 ? pct : 100}%` }} />
      </span>
    </button>
  )
}
