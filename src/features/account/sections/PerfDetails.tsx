import { useState } from 'react'
import { currentDevice, deviceTier } from '../../../lib/device'
import { readPerf, summarize } from '../../../lib/perf'
import { t } from '../../../i18n'
import { decimal } from '../../../lib/format'

const TIER: Record<string, string> = { low: t('gama baja'), mid: t('gama media'), high: t('potente') }
const ms = (v?: number) => (v === undefined ? '—' : v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${v} ms`)

/** Mediciones de este dispositivo (Fase 5 de la auditoría): para comprobar el rendimiento en un móvil sin herramientas. */
export default function PerfDetails() {
  const [open, setOpen] = useState(false)
  const d = currentDevice()
  const p = open ? readPerf() : {}
  const s = summarize(p.games)
  return (
    <details className="text-xs text-gray-400" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary className="cursor-pointer">{t('Rendimiento de este dispositivo')}</summary>
      {open && (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1" data-testid="perf">
          <dt>{t('Dispositivo')}</dt>
          <dd>
            {d.cores ?? '?'} {t('núcleos')} · {d.memoryGB ? `${d.memoryGB} GB` : '? GB'} · {TIER[deviceTier(d)]}
          </dd>
          <dt>{t('Arranque')}</dt>
          <dd>{ms(p.startupMs)}</dd>
          <dt>{t('Motor listo')}</dt>
          <dd>{ms(p.engineReadyMs)}</dd>
          <dt>{t('Análisis')}</dt>
          <dd>
            {s
              ? t('{sec} s/partida · {ms} ms/posición · repaso {pct} % ({n} partidas)', { sec: decimal(s.secondsPerGame), ms: Math.round(s.msPerPosition), pct: Math.round(s.deepShare * 100), n: s.games })
              : t('aún sin partidas analizadas')}
          </dd>
          <dt>{t('Memoria')}</dt>
          <dd>{p.heapPeakMB ? t('{mb} MB (app; el motor aparte)', { mb: p.heapPeakMB }) : '—'}</dd>
        </dl>
      )}
    </details>
  )
}
