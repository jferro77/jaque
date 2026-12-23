import { HealthBar, MemoryMeter } from '../../ui/game'
import RichIcon from '../../ui/RichIcon'
import Icon from '../../ui/Icon'
import { healthPct, healthTone, type MemoryArea } from '../../lib/memory'
import { AREA_LOOK, useMemory } from './memoryData'
import { t } from '../../i18n'

/*
 * Diversión F6 · Medidor de memoria en Inicio: cuánto recuerdas de lo aprendido (lecciones, aperturas y tus
 * errores), lo que toca repasar hoy y lo que está a punto de olvidarse (rescates). Las áreas pierden color al olvidar.
 */

export interface MemoryNav {
  /** Tanda mixta de repaso (lecciones y puzzles). */
  onRecall: () => void
  /** «Defiende tu repertorio». */
  onDefend: () => void
  /** Errores de tus partidas. */
  onMistakes: () => void
}

export default function MemoryCard({ nav }: { nav: MemoryNav }) {
  const m = useMemory()
  if (!m || m.report.health === null) return null
  const { report } = m
  const due = m.recallDue + m.openingDue
  const tone = healthTone(report.health ?? 1)
  const open = (a: MemoryArea) => (a === 'openings' ? nav.onDefend : a === 'errors' && m.recallDue === 0 && m.mistakeDue > 0 ? nav.onMistakes : nav.onRecall)
  return (
    <section className="card space-y-4" data-testid="memory-card" data-tour="home-memory" aria-label={t('Memoria')}>
      <div className="flex items-center gap-4">
        <MemoryMeter value={report.health} size={104} />
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-gray-400">{t('Memoria')}</p>
          <p className="font-display text-xl font-extrabold leading-tight">
            {due > 0
              ? t('{n} por repasar', { n: due })
              : tone === 'fresh'
                ? t('¡Todo fresco!')
                : t('Nada pendiente hoy')}
          </p>
          {report.rescue > 0 && (
            <p className="flex items-center gap-1.5 text-sm font-bold text-ok" data-testid="memory-rescue">
              <RichIcon name="buoy" color="var(--color-ok)" size={20} />
              {t('{n} a punto de olvidarse', { n: report.rescue })}
            </p>
          )}
          {m.recallDue > 0 ? (
            <button className="btn btn-primary min-h-11 rounded-full px-5" onClick={nav.onRecall} data-testid="memory-recall">
              <Icon name="refresh" size={18} /> {t('Repasar')}
            </button>
          ) : m.openingDue > 0 ? (
            <button className="btn btn-primary min-h-11 rounded-full px-5" onClick={nav.onDefend} data-testid="memory-defend">
              <Icon name="refresh" size={18} /> {t('Defender repertorio')}
            </button>
          ) : null}
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {report.areas.map((a) => {
          const look = AREA_LOOK[a.area]
          const areaDue = a.area === 'openings' ? m.openingDue : a.due
          return (
            <HealthBar
              key={a.area}
              value={a.health}
              color={look.color}
              icon={look.icon}
              label={look.label()}
              due={areaDue}
              onClick={open(a.area)}
            />
          )
        })}
      </div>
    </section>
  )
}

/** Franja compacta del mapa de lecciones: memoria de tus lecciones y botón de repaso si hay pendientes. */
export function MemoryStrip({ onRecall }: { onRecall: () => void }) {
  const m = useMemory()
  const lessons = m?.report.areas.find((a) => a.area === 'lessons')
  if (!m || !lessons) return null
  return (
    <div className="card flex items-center gap-3 p-3 sm:p-3" data-testid="path-memory">
      <MemoryMeter value={lessons.health} size={64} label={t('Memoria de tus lecciones')} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold uppercase tracking-wide text-gray-400">{t('Memoria de tus lecciones')}</p>
        <p className="font-display text-lg font-extrabold leading-tight">
          {m.recallDue > 0 ? t('{n} por repasar', { n: m.recallDue }) : t('{pct}% al día', { pct: healthPct(lessons.health) })}
        </p>
        {lessons.rescue > 0 && <p className="text-xs font-bold text-ok">{t('{n} a punto de olvidarse', { n: lessons.rescue })}</p>}
      </div>
      {m.recallDue > 0 && (
        <button className="btn btn-primary shrink-0 rounded-full" onClick={onRecall} data-testid="path-recall">
          <Icon name="refresh" size={16} /> {t('Repasar')}
        </button>
      )}
    </div>
  )
}
