import { timeAgo, speedName } from '../../lib/format'
import { mySide, opponentOf, outcomeOf } from '../../lib/highlights'
import type { ImportedGame } from '../../lib/db'
import type { GameReview } from '../../lib/review'
import MoveBadge from './MoveBadge'

const RESULT = {
  win: { short: 'V', label: 'Victoria', cls: 'bg-ok text-gray-900' },
  loss: { short: 'D', label: 'Derrota', cls: 'bg-coral text-gray-900' },
  draw: { short: '½', label: 'Tablas', cls: 'bg-gray-600 text-gray-100' },
  unknown: { short: '·', label: 'Sin terminar', cls: 'bg-gray-700 text-gray-300' },
}

/** Fila de una partida: resultado, rival, ritmo, cuándo y la precisión si está analizada. */
export default function GameRow({
  game,
  review,
  analyzing,
  onOpen,
}: {
  game: ImportedGame
  review?: GameReview
  analyzing?: boolean
  onOpen: () => void
}) {
  const res = RESULT[outcomeOf(game)]
  const opp = opponentOf(game)
  const me = review && mySide(game, review)
  return (
    <button className="flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-gray-700 sm:px-4" onClick={onOpen}>
      <span className={`figure grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm ${res.cls}`} aria-label={res.label}>
        {res.short}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 font-semibold">
          <span aria-hidden="true" className="text-gray-400">
            {game.userColor === 'white' ? '♔' : '♚'}
          </span>
          <span className="truncate">{opp.name}</span>
          {opp.rating && <span className="shrink-0 text-sm font-normal text-gray-400">({opp.rating})</span>}
        </span>
        <span className="block truncate text-xs text-gray-400">
          {speedName(game.speed)} · {timeAgo(game.playedAt)} · {game.source === 'lichess' ? 'Lichess' : 'Chess.com'}
          {game.opening ? ` · ${game.opening}` : ''}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2 text-sm">
        {me ? (
          <>
            {me.counts.brilliant > 0 && (
              <span className="flex items-center gap-1" title="Brillantes">
                <MoveBadge cls="brilliant" size={14} />
                {me.counts.brilliant}
              </span>
            )}
            {me.counts.blunder > 0 && (
              <span className="hidden items-center gap-1 sm:flex" title="Errores graves">
                <MoveBadge cls="blunder" size={14} />
                {me.counts.blunder}
              </span>
            )}
            <span className="rounded-full bg-gray-900 px-2.5 py-1 font-semibold tabular-nums" title="Tu precisión">
              {me.accuracy.toFixed(0)}%
            </span>
          </>
        ) : analyzing ? (
          <span className="animate-pulse text-xs text-brand">Analizando…</span>
        ) : (
          <span className="text-xs text-gray-500">Sin analizar</span>
        )}
      </span>
    </button>
  )
}
