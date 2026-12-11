import { useEffect, useState } from 'react'
import type { Strength } from '../../lib/strength'
import Icon from '../../ui/Icon'
import { GAMES_EVENT } from '../account/links'
import { SYNCED_EVENT } from '../account/syncStore'
import { loadStrength } from '../plan/level'
import { REVIEWS_EVENT } from '../review/analysisQueue'

const CONFIDENCE: Record<Strength['confidence'], string> = {
  baja: 'Estimación inicial: mejora con más partidas',
  media: 'Estimación razonable',
  alta: 'Estimación fiable',
}

/** Inicio: tu nivel estimado a partir de tus partidas, cuentas y puzzles, con el detalle de cada fuente. */
export default function LevelCard({ onPlacement }: { onPlacement: () => void }) {
  const [s, setS] = useState<Strength | null | undefined>(undefined)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const load = () => loadStrength().then(setS)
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
        <p className="text-sm text-gray-400">Conecta tu cuenta o haz el test de colocación (10 puzzles, 3 minutos).</p>
        <button className="btn w-full" onClick={onPlacement}>
          Hacer el test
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
          <li className="text-xs text-gray-500">Escala de la app (≈ Elo de club). Lichess suele dar unos 300 puntos más.</li>
        </ul>
      )}
    </section>
  )
}
