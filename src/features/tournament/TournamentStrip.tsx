import { t } from '../../i18n'
import { countdown, daysBetween, type Tournament } from '../../lib/tournament'
import CupTags from './CupTags'
import { dayKey } from '../../lib/xp'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'

/** Aviso en Inicio de que el plan de hoy prepara uno o varios torneos (el más cercano primero). */
export default function TournamentStrip({ cups, onClick }: { cups: Tournament[]; onClick: () => void }) {
  const [cup, ...rest] = cups
  return (
    <button className="card flex w-full items-center gap-3 !py-3 text-left transition-colors hover:bg-gray-700" onClick={onClick} data-testid="tournament-strip">
      <RichIcon name="medal" color="var(--color-gold)" size={36} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-lg font-bold leading-tight">{cup.name}</span>
        <span className="block text-sm font-semibold text-gray-400">{countdown(daysBetween(dayKey(), cup.date))}</span>
        <CupTags cup={cup} size={16} className="mt-1" />
        {rest.length > 0 && <span className="block truncate text-sm font-semibold text-gray-400">{t('Después: {name}', { name: rest.map((c) => c.name).join(', ') })}</span>}
      </span>
      <Icon name="arrow" size={20} className="text-gray-400" />
    </button>
  )
}
