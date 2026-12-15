import { PRACTICES, usePracticeStatus } from './practices'
import { LEVELS } from '../../lib/levels'
import MiniBoard from '../board/MiniBoard'
import Icon from '../../ui/Icon'
import { GlyphTile } from '../../ui/kit'
import { GOAL_ICON, goalLabel } from './practiceLook'
import { t } from '../../i18n'

const COLOR = 'var(--color-endgames)'

/** Pestaña «Prácticas» de Lecciones: posiciones para jugar contra el motor, con su estado. */
export default function PracticeList({ onOpen }: { onOpen: (id: string) => void }) {
  const { cards, now } = usePracticeStatus()
  const levels = LEVELS.filter((l) => PRACTICES.some((p) => p.lesson.level === l.id))
  const done = cards ? PRACTICES.filter((p) => cards.has(p.id)).length : 0
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-[var(--radius-card)] bg-brand-field p-4 text-white" style={{ backgroundImage: `radial-gradient(circle at 85% 20%, color-mix(in srgb, ${COLOR} 40%, transparent), transparent 60%)` }}>
        <GlyphTile icon="swords" color={COLOR} size={52} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold leading-tight">{t('Juega contra el motor')}</p>
          <p className="text-sm text-white/75">{t('Cumple el objetivo. El rival no regala nada.')}</p>
        </div>
        <span className="figure text-2xl tabular-nums text-[#c6f432]">
          {done}
          <span className="text-base text-white/60">/{PRACTICES.length}</span>
        </span>
      </div>
      {levels.map((l) => {
        const list = PRACTICES.filter((p) => p.lesson.level === l.id)
        return (
          <section key={l.id} aria-labelledby={`practice-level-${l.id}`} className="space-y-2.5">
            <h2 id={`practice-level-${l.id}`} className="flex items-center gap-2 text-lg">
              <span className="figure grid h-8 w-8 place-items-center rounded-full bg-gray-800 text-base">{l.id}</span>
              {l.name}
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((p) => {
                const due = cards?.get(p.id)
                const isDone = due !== undefined
                const toReview = isDone && due <= now
                return (
                  <li key={p.id}>
                    <button
                      className="card flex h-full w-full items-center gap-3 p-2.5 text-left transition-[background-color,transform] hover:bg-gray-700 active:scale-[0.98]"
                      onClick={() => onOpen(p.id)}
                      data-testid="practice-card"
                    >
                      <span className="relative">
                        <MiniBoard fen={p.practice.fen} orientation={p.practice.side} size={64} className="rounded-[10px]" />
                        {isDone && (
                          <span
                            className={`absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full text-gray-900 shadow ${toReview ? 'bg-[#ffd25c]' : 'bg-ok'}`}
                            role="img"
                            aria-label={toReview ? t('Toca repasar') : t('Superada')}
                          >
                            {toReview ? <span className="text-sm font-black">↻</span> : <Icon name="check" size={14} />}
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 font-display font-bold leading-tight" style={{ color: 'color-mix(in srgb, var(--color-endgames) 70%, var(--color-gray-50))' }}>
                          <Icon name={GOAL_ICON[p.practice.goal]} size={16} />
                          {goalLabel(p.practice.goal, p.practice.maxMoves)}
                        </span>
                        <span className="mt-0.5 block text-sm leading-snug text-gray-300">{p.lesson.title}</span>
                      </span>
                      <Icon name="play" size={18} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
