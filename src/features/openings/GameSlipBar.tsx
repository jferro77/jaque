import { useEffect, useState } from 'react'
import type { ImportedGame } from '../../lib/db'
import { trapKey } from '../../lib/guide'
import { localSan } from '../../lib/openings'
import { t } from '../../i18n'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'
import { plyLabel } from './explorerData'
import { recallPart, slipOfGame, type GameSlip } from './openingPractice'

/** En una partida tuya: «aquí te saliste de tu apertura», y practicar justo eso. Si la seguiste, no sale nada. */
export default function GameSlipBar({ game, onSee, onPractice }: { game: ImportedGame; onSee: (ply: number) => void; onPractice: (repId: string, part: string) => void }) {
  const [found, setFound] = useState<GameSlip | null>(null)
  useEffect(() => {
    let live = true
    slipOfGame(game).then((s) => live && setFound(s), (e) => console.error('[jaque] Apertura de la partida:', e))
    return () => {
      live = false
    }
  }, [game])
  if (!found) return null
  const { slip, trap, repId, name } = found
  if (trap)
    return (
      <div className="flex items-center gap-2 rounded-[14px] bg-gray-800 px-3 py-1 md:w-fit" data-testid="game-trap">
        <button className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 text-left" onClick={() => onSee(trap.ply)}>
          <RichIcon name="target" color="var(--color-ok)" size={24} />
          <span className="min-w-0 text-sm leading-tight">
            <span className="block font-bold">{t('Trampa con {move}', { move: plyLabel(trap.ply, trap.trap.bait) })}</span>
            <span className="block text-gray-400">{trap.fell ? t('¡El rival picó!') : t('Esta vez no picó')}</span>
          </span>
        </button>
        <button className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold text-brand" onClick={() => onPractice(repId, trapKey(trap.trap))}>
          {t('Verla')} <Icon name="arrow" size={16} />
        </button>
      </div>
    )
  return (
    <div className="flex items-center gap-2 rounded-[14px] bg-gray-800 px-3 py-1 md:w-fit" data-testid="game-slip">
      <button className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 text-left" onClick={() => onSee(slip.ply)}>
        <RichIcon name="target" color="var(--color-coral)" size={24} />
        <span className="min-w-0 text-sm leading-tight">
          <span className="block font-bold">{t('Te saliste de tu apertura con {move}', { move: plyLabel(slip.ply, slip.played) })}</span>
          <span className="block text-gray-400">{t('En {name} se juega {move}', { name, move: localSan(slip.move.san) })}</span>
        </span>
      </button>
      <button className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold text-brand" onClick={() => onPractice(repId, recallPart(slip.move.line, slip.move.ply - 1))}>
        {t('Practicar')} <Icon name="arrow" size={16} />
      </button>
    </div>
  )
}
