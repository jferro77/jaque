import { Chess } from 'chess.js'
import Coach from '../../ui/Coach'
import Icon from '../../ui/Icon'
import MoveBadge from './MoveBadge'
import { sanOf } from '../../lib/chess'
import { localSan } from '../../lib/openings'
import { CLASS_INFO, ERROR_CLASSES, evalFor } from '../../lib/review'
import { moveLabel, variationArrows } from './variationLook'
import { branchPoint, continuation, pathTo, type TryJudge, type TreeMove, type VariationTree } from '../../lib/variationTree'
import { explainWrong } from '../../lib/whyWrong'
import { t } from '../../i18n'

function verdict(node: TreeMove<TryJudge>, parentFen: string, mine: boolean): string {
  const d = node.data!
  const best = d.bestUci ? localSan(sanOf(parentFen, d.bestUci) ?? '') : ''
  switch (d.cls) {
    case 'brilliant':
    case 'great':
    case 'best':
      return mine ? t('¡Esa es la mejor!') : t('Es la mejor jugada de tu rival.')
    case 'excellent':
      return mine ? t('¡Excelente! Casi tan buena como la mejor.') : t('Muy buena jugada de tu rival.')
    case 'forced':
      return t('Con mate en contra ya no hay salvación.')
    case 'good':
      return mine ? t('Buena, pero había algo mejor: {best}.', { best }) : t('Buena, pero tu rival tenía algo mejor: {best}.', { best })
    default: {
      if (!mine) return t('Tu rival falla: era mejor {best}.', { best })
      const why = explainWrong({ fen: parentFen, wrong: node.uci, reply: d.replyScore ? { ...d.replyScore, pv: d.replyPv } : undefined }).refutation
      return why || t('Era mejor {best}.', { best })
    }
  }
}

interface Props {
  tree: VariationTree<TryJudge>
  id: string
  userColor: 'white' | 'black'
  thinking: boolean
  onGo: (id: string) => void
  onBack: () => void
  onReply: () => void
  onRemove: () => void
}

/** Ficha de la jugada actual de una variante «¿Y si…?» (NEW-020). */
export default function VariationCard({ tree, id, userColor, thinking, onGo, onBack, onReply, onRemove }: Props) {
  const node = tree.nodes[id]
  const parent = tree.nodes[node.parent!]
  const userIsWhite = userColor === 'white'
  const mine = (node.ply % 2 === 0) === userIsWhite
  const d = node.data
  const chess = new Chess(node.fen)
  const rivalTurn = (chess.turn() === 'w') !== userIsWhite
  const ev = d ? evalFor(d.evalAfter, userColor) : undefined
  const arrows = variationArrows(node, userIsWhite)
  const good = d && !ERROR_CLASSES.includes(d.cls) && d.cls !== 'good' && d.cls !== 'forced'
  const start = branchPoint(tree, id)
  const line = pathTo(tree, id).filter((n) => tree.nodes[n].ply > tree.nodes[start].ply)
  const san = (uci: string, fen: string) => localSan(sanOf(fen, uci) ?? uci)

  return (
    <div className="card min-h-24 space-y-2.5 p-3 ring-2 ring-calc sm:p-4" aria-live="polite">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        {d ? (
          <span key={id} className="animate-pop">
            <MoveBadge cls={d.cls} size={30} />
          </span>
        ) : (
          <span className="grid h-[30px] w-[30px] place-items-center rounded-full bg-gray-700">
            <span className="h-3 w-3 animate-ping rounded-full bg-calc" />
          </span>
        )}
        <p className="min-w-0 flex-1 text-[17px] font-extrabold leading-tight" style={d ? { color: CLASS_INFO[d.cls].color } : undefined}>
          <span className="text-gray-100">{moveLabel(node)}</span> {d ? CLASS_INFO[d.cls].name.toLowerCase() : ''}
        </p>
        {ev && (
          <span
            className={`whitespace-nowrap rounded-[8px] px-2 py-1 text-sm font-bold tabular-nums ${ev.side === 'you' ? 'bg-ok-soft text-ok' : ev.side === 'rival' ? 'bg-coral-soft text-coral' : 'bg-gray-900 text-gray-200'}`}
            title={t('Quién va mejor después de la jugada')}
          >
            {ev.text}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <Coach mood={!d ? 'piensa' : good ? (mine ? 'celebra' : 'explica') : mine ? 'corrige' : 'pista'} size={44} />
        <p className="min-w-0 flex-1 leading-snug text-gray-200">{d ? verdict(node, parent.fen, mine) : thinking ? t('Pensando…') : '…'}</p>
      </div>

      {(arrows.best || arrows.reply) && (
        <div className="flex flex-wrap gap-2 text-sm font-bold">
          {arrows.best && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-2.5 py-1 text-ok">
              <Icon name="star" size={14} /> {san(arrows.best, parent.fen)}
            </span>
          )}
          {arrows.reply && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3b82f6]/15 px-2.5 py-1 text-analysis" title={t('Tu mejor respuesta')}>
              <Icon name="bulb" size={14} /> {t('Tu mejor')}: {san(arrows.reply, node.fen)}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {rivalTurn && !chess.isGameOver() && (
          <button className="btn btn-primary min-h-10" disabled={thinking} onClick={onReply}>
            <Icon name="bolt" size={18} /> {t('Respuesta del rival')}
          </button>
        )}
        <button className={`btn min-h-10 ${rivalTurn && !chess.isGameOver() ? '' : 'btn-primary'}`} onClick={onBack}>
          <Icon name="back" size={18} /> {t('Volver a la partida')}
        </button>
        <button className="btn btn-ghost min-h-10 px-3" onClick={onRemove} aria-label={t('Borrar esta jugada y lo que sigue')} title={t('Borrar esta jugada y lo que sigue')}>
          <Icon name="trash" size={18} />
        </button>
      </div>

      <ol className="flex flex-wrap gap-1 text-sm" aria-label={t('Tu variante')}>
        {[...line, ...continuation(tree, id)].map((n) => {
          const m = tree.nodes[n]
          return (
            <li key={n}>
              <button
                className={`flex items-center gap-1 rounded-lg px-1.5 py-0.5 font-semibold ${n === id ? 'bg-calc text-gray-900' : 'bg-gray-900 hover:bg-gray-700'}`}
                aria-current={n === id ? 'step' : undefined}
                onClick={() => onGo(n)}
              >
                {m.data && <MoveBadge cls={m.data.cls} size={14} />}
                {moveLabel(m)}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
