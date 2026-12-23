import { countdown, daysBetween, type Tournament } from '../../lib/tournament'
import { dayKey } from '../../lib/xp'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'

/** Aviso en Inicio de que el plan de hoy prepara un torneo. */
export default function TournamentStrip({ cup, onClick }: { cup: Tournament; onClick: () => void }) {
  return (
    <button className="card flex w-full items-center gap-3 !py-3 text-left transition-colors hover:bg-gray-700" onClick={onClick} data-testid="tournament-strip">
      <RichIcon name="medal" color="var(--color-gold)" size={36} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-lg font-bold leading-tight">{cup.name}</span>
        <span className="block text-sm font-semibold text-gray-400">{countdown(daysBetween(dayKey(), cup.date))}</span>
      </span>
      <Icon name="arrow" size={20} className="text-gray-400" />
    </button>
  )
}
