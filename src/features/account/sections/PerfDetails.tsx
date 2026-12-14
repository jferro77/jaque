import { useState } from 'react'
import { currentDevice, deviceTier } from '../../../lib/device'
import { readPerf, summarize } from '../../../lib/perf'

const TIER: Record<string, string> = { low: 'gama baja', mid: 'gama media', high: 'potente' }
const ms = (v?: number) => (v === undefined ? '—' : v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${v} ms`)

/** Mediciones de este dispositivo (Fase 5 de la auditoría): para comprobar el rendimiento en un móvil sin herramientas. */
export default function PerfDetails() {
  const [open, setOpen] = useState(false)
  const d = currentDevice()
  const p = open ? readPerf() : {}
  const s = summarize(p.games)
  return (
    <details className="text-xs text-gray-400" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary className="cursor-pointer">Rendimiento de este dispositivo</summary>
      {open && (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1" data-testid="perf">
          <dt>Dispositivo</dt>
          <dd>
            {d.cores ?? '?'} núcleos · {d.memoryGB ? `${d.memoryGB} GB` : '? GB'} · {TIER[deviceTier(d)]}
          </dd>
          <dt>Arranque</dt>
          <dd>{ms(p.startupMs)}</dd>
          <dt>Motor listo</dt>
          <dd>{ms(p.engineReadyMs)}</dd>
          <dt>Análisis</dt>
          <dd>
            {s
              ? `${s.secondsPerGame.toFixed(1)} s/partida · ${Math.round(s.msPerPosition)} ms/posición · repaso ${Math.round(s.deepShare * 100)} % (${s.games} partidas)`
              : 'aún sin partidas analizadas'}
          </dd>
          <dt>Memoria</dt>
          <dd>{p.heapPeakMB ? `${p.heapPeakMB} MB (app; el motor aparte)` : '—'}</dd>
        </dl>
      )}
    </details>
  )
}
