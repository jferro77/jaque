import { GOALS, type Goal } from '../../lib/openingPick'
import { t } from '../../i18n'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'
import { GOAL_LOOK } from './goalLook'

/** Encontrar tu apertura: la entrada desde Aperturas y desde el buscador. La pantalla es FindOpening.tsx. */

export function FindEntry({ main, onFind }: { /** Es lo primero que conviene hacer: aún no hay repertorio. */ main: boolean; onFind: (find: 'preguntas' | Goal) => void }) {
  return (
    <section className="card space-y-3" aria-labelledby="find-title" data-tour="opening-find">
      <h2 id="find-title" className="text-xl">
        {t('Encuentra tu apertura')}
      </h2>
      <button className={`btn min-h-12 w-full text-base ${main ? 'btn-primary' : ''}`} onClick={() => onFind('preguntas')} data-testid="find-quiz">
        <Icon name="play" size={18} /> {t('¿Cómo te gusta jugar?')}
      </button>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {GOALS.map((g) => (
          <button key={g} className="flex min-h-14 items-center gap-2 rounded-[14px] bg-gray-700/50 p-2.5 text-left font-bold leading-tight hover:bg-gray-700" onClick={() => onFind(g)} data-testid={`goal-${g}`}>
            <RichIcon name={GOAL_LOOK[g].icon} color={GOAL_LOOK[g].color} size={30} />
            <span className="min-w-0">{GOAL_LOOK[g].name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

/** Lo escrito en el buscador es algo que se quiere hacer («trampas»): lleva a su lista. */
export function GoalResults({ goals, onFind }: { goals: Goal[]; onFind: (goal: Goal) => void }) {
  return goals.map((g) => (
    <button key={g} className="mb-2 flex w-full items-center gap-3 rounded-[14px] bg-gray-700/50 p-3 text-left hover:bg-gray-700" onClick={() => onFind(g)} data-testid={`goal-result-${g}`}>
      <RichIcon name={GOAL_LOOK[g].icon} color={GOAL_LOOK[g].color} size={34} />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-bold leading-tight">{GOAL_LOOK[g].name}</span>
        <span className="text-sm text-gray-400">{t('Ver las aperturas para eso')}</span>
      </span>
      <Icon name="arrow" size={18} />
    </button>
  ))
}
