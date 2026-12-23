import { t } from '../../i18n'
import { GameButton, GlowBar, ScreenTitle } from '../../ui/game'
import Icon from '../../ui/Icon'
import { CoachSays } from '../../ui/kit'
import RichIcon from '../../ui/RichIcon'
import { chaptersSeen } from './state'
import { CHAPTERS, type TourId } from './steps'

/** Tutorial completo: un capítulo por zona; cada uno se recorre sobre la pantalla de verdad. */
export default function GuidePage({ onStart }: { onStart: (id: TourId) => void }) {
  const seen = chaptersSeen()
  const n = CHAPTERS.filter((c) => seen.has(c.id)).length
  const next = CHAPTERS.find((c) => !seen.has(c.id))
  return (
    <div className="mx-auto max-w-3xl space-y-5" data-testid="guide">
      <ScreenTitle icon="bulb" color="var(--color-gold)" title={t('Tutorial')} />
      <CoachSays mood={next ? 'explica' : 'celebra'}>
        <p>{next ? t('Todo lo que puedes hacer en Jaque, por partes. Toca lo que quieras aprender.') : t('¡Ya lo has visto todo! Vuelve cuando quieras.')}</p>
      </CoachSays>
      <div className="flex items-center gap-3">
        <GlowBar className="flex-1" value={n / CHAPTERS.length} color="var(--color-ok)" label={t('Capítulos vistos')} />
        <span className="figure tabular-nums text-gray-400">
          {n}/{CHAPTERS.length}
        </span>
      </div>
      <GameButton className="w-full" onClick={() => onStart(next && n > 0 ? next.id : 'all')}>
        {next && n > 0 ? t('Seguir: {name}', { name: next.title }) : t('Verlo todo seguido')}
      </GameButton>
      <ul className="grid gap-3 sm:grid-cols-2">
        {CHAPTERS.map((c) => (
          <li key={c.id}>
            <button className="card flex w-full items-center gap-3 !py-3 text-left transition-colors hover:bg-gray-700" onClick={() => onStart(c.id)}>
              <RichIcon name={c.icon} color={c.color} size={38} />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-bold leading-tight">{c.title}</span>
                <span className="block text-sm text-gray-400">{t('{n} pasos', { n: c.steps.length })}</span>
              </span>
              {seen.has(c.id) ? <RichIcon name="check" color="var(--color-ok)" size={26} label={t('Visto')} /> : <Icon name="arrow" size={20} className="text-gray-400" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
