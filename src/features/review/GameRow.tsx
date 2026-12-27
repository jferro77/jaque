import { timeAgo, speedName } from '../../lib/format'
import { mySide, opponentOf, outcomeOf } from '../../lib/highlights'
import type { ImportedGame } from '../../lib/db'
import type { GameReview } from '../../lib/review'
import KindChips from './KindChips'
import MoveBadge from './MoveBadge'
import { RESULT } from './result'
import { openingFamily } from '../../lib/gameOpening'
import { t } from '../../i18n'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'

const SITE = { lichess: 'Lichess', chesscom: 'Chess.com', jaque: 'Jaque', pgn: '' }

/** Fila de una partida: resultado bien visible, rival, ritmo, cuándo y la precisión si está analizada. */
export default function GameRow({
  game,
  review,
  analyzing,
  opening = game.opening,
  onOpen,
}: {
  game: ImportedGame
  /** Solo hace falta el resumen de los dos bandos (las partidas de amigos no traen más). */
  review?: Pick<GameReview, 'white' | 'black'>
  analyzing?: boolean
  /** Apertura jugada; null si no sigue ninguna conocida, '' mientras se calcula. Por defecto, la que dio el sitio. */
  opening?: string | null
  onOpen: () => void
}) {
  const res = RESULT[outcomeOf(game)]
  const opp = opponentOf(game)
  const me = review && mySide(game, review)
  return (
    <button className={`relative flex w-full min-w-0 items-center gap-2.5 py-3 pl-4 pr-3 text-left transition-colors hover:bg-gray-700 sm:pr-4 ${res.tint}`} onClick={onOpen}>
      <span className={`absolute inset-y-0 left-0 w-1.5 ${res.stripe}`} aria-hidden="true" />
      <span className="flex w-14 shrink-0 flex-col items-center gap-0.5">
        <span className={`grid h-10 w-10 place-items-center rounded-[12px] text-lg font-black shadow-sm ${res.badge}`} aria-hidden="true">
          {res.icon ? <Icon name={res.icon} size={22} /> : res.mark}
        </span>
        <span className={`text-xs font-bold uppercase tracking-wide ${res.text}`}>{res.label}</span>
      </span>
      <span className="min-w-0 flex-1">
        {/* El nombre manda: hasta 2 líneas; el rating va en la línea de abajo, en pequeño. */}
        <span className="flex items-start gap-1.5 font-semibold leading-snug">
          <span
            aria-label={game.userColor === 'white' ? t('Con blancas') : t('Con negras')}
            className={`mt-[0.2em] h-3.5 w-3.5 shrink-0 rounded-full border border-gray-500 ${game.userColor === 'white' ? 'bg-white' : 'bg-gray-950'}`}
          />
          <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">{opp.name}</span>
        </span>
        <span className="line-clamp-2 text-xs text-gray-400">
          {opp.rating && <span className="font-semibold text-gray-300">{opp.rating} · </span>}
          {[speedName(game.speed), timeAgo(game.playedAt), game.event ?? SITE[game.site ?? game.source]].filter(Boolean).join(' · ')}
        </span>
        {!!(game.variant || game.bot) && (
          <span className="mt-1 flex flex-wrap gap-1">
            <KindChips game={game} />
          </span>
        )}
        {typeof opening === 'string' && !game.startFen && (
          <span className="mt-0.5 flex min-h-5 items-center gap-1.5 text-sm font-semibold text-gray-200" data-testid="row-opening">
            {opening && (
              <>
                <RichIcon name="book" color="var(--color-openings)" size={16} />
                <span className="line-clamp-2 min-w-0 leading-tight">{openingFamily(opening)}</span>
              </>
            )}
          </span>
        )}
      </span>
      <span className="flex shrink-0 items-center gap-2 text-sm">
        {me ? (
          <>
            {/* En móvil van uno sobre otro: así los errores graves también se ven. */}
            <span className="flex flex-col items-end gap-0.5 sm:flex-row sm:items-center sm:gap-2">
            {me.counts.brilliant > 0 && (
              <span className="flex items-center gap-1" title={t('Brillantes')}>
                <MoveBadge cls="brilliant" size={14} />
                {me.counts.brilliant}
              </span>
            )}
            {me.counts.blunder > 0 && (
              <span className="flex items-center gap-1" title={t('Errores graves')}>
                <MoveBadge cls="blunder" size={14} />
                {me.counts.blunder}
              </span>
            )}
            </span>
            <AccuracyRing value={me.accuracy} />
          </>
        ) : analyzing ? (
          <span className="animate-pulse text-xs text-brand">{t('Analizando…')}</span>
        ) : (
          <span className="max-w-14 text-right text-xs text-gray-400">{t('Sin analizar')}</span>
        )}
      </span>
    </button>
  )
}

/** Precisión como anillo de color (verde ≥ 85, azul ≥ 70, naranja por debajo). */
export function AccuracyRing({ value, size = 40 }: { value: number; size?: number }) {
  const r = 15
  const c = 2 * Math.PI * r
  const color = value >= 85 ? 'var(--color-ok)' : value >= 70 ? 'var(--color-brand)' : 'var(--color-coral)'
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} title={t('Tu precisión')}>
      <svg viewBox="0 0 36 36" width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r={r} fill="none" stroke="var(--color-gray-700)" strokeWidth="4" />
        <circle cx="18" cy="18" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
      </svg>
      <span className="absolute text-xs font-bold tabular-nums" aria-label={t('Precisión {pct} %', { pct: value.toFixed(0) })}>
        {value.toFixed(0)}
      </span>
    </span>
  )
}
