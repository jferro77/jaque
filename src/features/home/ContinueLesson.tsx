import { useEffect, useState } from 'react'
import Icon from '../../ui/Icon'
import { PILLAR_LOOK, heroGlow } from '../lessons/look'
import { lastResume, type Resume } from '../lessons/resume'
import { t } from '../../i18n'

/** MEJ-012: en Inicio, «Continuar: paso 4 de 9» si hay una lección a medias. */
export default function ContinueLesson({ onOpen }: { onOpen: (lessonId: string) => void }) {
  const [r, setR] = useState<Resume | null>(null)
  useEffect(() => {
    void lastResume().then(setR, () => setR(null))
  }, [])
  if (!r) return null
  const look = PILLAR_LOOK[r.lesson.pillar] ?? PILLAR_LOOK.TAC
  const pct = Math.round(((r.step - 1) / r.total) * 100)
  return (
    <button
      className="relative flex w-full items-center gap-4 overflow-hidden rounded-[var(--radius-lg)] bg-brand-field p-4 text-left text-white shadow-[var(--shadow-card)] transition-transform animate-rise active:scale-[0.99]"
      style={{ backgroundImage: heroGlow(look.color) }}
      onClick={() => onOpen(r.lesson.id)}
      data-testid="continue-lesson"
    >
      <span className="pointer-events-none absolute -bottom-6 -right-4 opacity-20" style={{ color: look.color }} aria-hidden="true">
        <Icon name={look.icon} size={120} />
      </span>
      <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full text-gray-900" style={{ background: look.color }} aria-hidden="true">
        <Icon name={look.icon} size={28} />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="eyebrow block !text-white/75">{t('Continuar: paso {step} de {total}', { step: r.step, total: r.total })}</span>
        <span className="mt-0.5 block truncate font-display text-xl font-bold leading-tight">{r.lesson.title}</span>
        <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={r.total} aria-valuenow={r.step - 1} aria-label={t('Progreso de la lección')}>
          <span className="block h-full rounded-full bg-[#c6f432]" style={{ width: `${Math.max(pct, 6)}%` }} />
        </span>
      </span>
      <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand text-on-brand shadow-[0_4px_0_var(--color-brand-shade)]">
        <Icon name="play" size={24} />
      </span>
    </button>
  )
}
