import { useState } from 'react'
import { GUIDES } from '../../content/guideIndex'
import { FEW_GAMES } from '../../lib/guide'
import { firstTraps, type TrapEntry } from '../../lib/trapIndex'
import list from '../../content/trapIndex.json'
import { getLang, t } from '../../i18n'
import Icon from '../../ui/Icon'
import KingChip from '../../ui/KingChip'
import RichIcon from '../../ui/RichIcon'
import MiniBoard from '../board/MiniBoard'
import { plyLabel } from './explorerData'
import { Bites } from './TrapParts'

const ALL = list as TrapEntry[]
const SHOWN = 3
const en = getLang() === 'en'
const guideName = (id: string) => {
  const g = GUIDES.find((x) => x.id === id)!
  return en ? g.nameEn : g.name
}

/** Las trampas que puedes poner, de todas las guías: tocar una la abre en la suya. */
export default function TrapPicks({ onTrap }: { onTrap: (guide: string, part: string) => void }) {
  return (
    <section className="space-y-4" aria-labelledby="trap-picks" data-testid="trap-picks">
      <h2 id="trap-picks" className="flex items-center gap-2 text-xl">
        <RichIcon name="trap" size={28} /> {t('Trampas para poner')}
      </h2>
      <Side color="white" title={t('Con blancas')} onTrap={onTrap} />
      <Side color="black" title={t('Con negras')} onTrap={onTrap} />
    </section>
  )
}

function Side({ color, title, onTrap }: { color: 'white' | 'black'; title: string; onTrap: (guide: string, part: string) => void }) {
  const [all, setAll] = useState(false)
  const mine = ALL.filter((x) => x.color === color)
  if (!mine.length) return null
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 text-base text-gray-300">
        <KingChip color={color} /> {title}
      </h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        {(all ? mine : firstTraps(mine, SHOWN)).map((x) => (
          <li key={`${x.guide}/${x.part}`}>
            <button
              className="flex h-full w-full items-center gap-3 rounded-[14px] bg-gray-800 p-2.5 text-left ring-1 ring-inset ring-gray-700 transition-transform active:scale-[0.99]"
              onClick={() => onTrap(x.guide, x.part)}
              data-testid={`trap-${x.guide}-${x.part}`}
            >
              <MiniBoard fen={x.fen} orientation={color} size={72} />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold leading-snug">{en ? x.titleEn : x.title}</span>
                <span className="block text-sm text-gray-400">
                  {guideName(x.guide)} · <span className="figure text-gray-200">{plyLabel(x.ply, x.bait)}</span>
                </span>
                {x.share && x.share.of >= FEW_GAMES && <Bites share={x.share} />}
              </span>
              <Icon name="arrow" size={18} className="text-gray-400" />
            </button>
          </li>
        ))}
      </ul>
      {!all && mine.length > SHOWN && (
        <button className="btn mt-2 min-h-11 w-full" onClick={() => setAll(true)}>
          {t('Ver las {n}', { n: mine.length })}
        </button>
      )}
    </div>
  )
}
