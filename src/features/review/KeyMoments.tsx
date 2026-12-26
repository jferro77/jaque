import { whiteBefore } from '../../lib/keyMoments'
import { moveNumber } from '../../lib/chess'
import { localSan } from '../../lib/openings'
import type { GameReview } from '../../lib/review'
import { t } from '../../i18n'
import RichIcon from '../../ui/RichIcon'
import MoveBadge from './MoveBadge'

/** Las 3–5 jugadas que decidieron la partida, con lo que cambiaron tus opciones de ganar. */
export default function KeyMoments({ review, white, current, onGo }: { review: GameReview; white: boolean; current: number; onGo: (ply: number) => void }) {
  if (!review.keyMoments.length) return null
  const mine = (p: number) => Math.round((white ? p : 1 - p) * 100)
  return (
    <section aria-labelledby="moments-title" className="space-y-1.5">
      <h2 id="moments-title" className="flex items-center gap-1.5 text-sm font-extrabold">
        <RichIcon name="bolt" color="var(--color-gold)" size={18} /> {t('Momentos clave')}
      </h2>
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(5.6rem,1fr))] gap-1.5">
        {review.keyMoments.map((i) => {
          const m = review.moves[i]
          const [from, to] = [mine(whiteBefore(review.moves, i)), mine(m.wpWhite)]
          const d = to - from
          return (
            <li key={i}>
              <button
                className={`w-full rounded-[10px] p-2 text-left transition-colors ${current === i ? 'bg-gray-600' : 'bg-gray-800 hover:bg-gray-700'}`}
                aria-current={current === i ? 'step' : undefined}
                onClick={() => onGo(i)}
              >
                <span className="flex items-center gap-1 whitespace-nowrap text-sm font-bold">
                  <MoveBadge cls={m.cls} size={16} />
                  {moveNumber(m.fenBefore)}
                  {m.color === 'b' ? '…' : '.'} {localSan(m.san)}
                </span>
                <span className="mt-1.5 flex items-center gap-1.5" title={t('Tus opciones de ganar: de {from} % a {to} %', { from, to })}>
                  <span className="g-why-meter flex-1" aria-hidden="true">
                    <span style={{ width: `${Math.min(from, to)}%`, background: 'var(--color-gray-400)' }} />
                    <span style={{ width: `${Math.abs(d)}%`, background: d > 0 ? 'var(--color-ok)' : 'var(--color-coral)' }} />
                  </span>
                  <span className={`text-xs font-extrabold tabular-nums ${d > 0 ? 'text-ok' : d < 0 ? 'text-coral' : 'text-gray-400'}`}>
                    {d > 0 ? '+' : d < 0 ? '−' : ''}
                    {Math.abs(d)}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
