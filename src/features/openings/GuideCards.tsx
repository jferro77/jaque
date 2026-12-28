import { useMemo } from 'react'
import { GUIDES, type GuideEntry } from '../../content/guideIndex'
import { fenAfterSans } from '../../lib/guide'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'
import { getLang, t } from '../../i18n'
import MiniBoard from '../board/MiniBoard'
import { useGuideProgress } from './guideStore'

/** Guías a fondo: la entrada desde Aperturas y desde el buscador. */

export function GuideCard({ g, onOpen }: { g: GuideEntry; onOpen: (id: string) => void }) {
  const progress = useGuideProgress(g.id)
  const fen = useMemo(() => fenAfterSans(g.start), [g.start])
  const n = Object.keys(progress?.done ?? {}).length
  return (
    <button className="card flex w-full items-center gap-4 text-left transition-transform active:scale-[0.99]" onClick={() => onOpen(g.id)} data-testid={`guide-${g.id}`}>
      <MiniBoard fen={fen} orientation={g.color} size={92} />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl font-bold leading-tight">{getLang() === 'en' ? g.nameEn : g.name}</span>
        <span className="mt-1 block text-sm text-gray-400">{g.color === 'white' ? t('Con blancas') : t('Con negras')}</span>
        <span className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-gray-200">
          {n > 0 && <RichIcon name="check" size={18} />}
          {n > 0 ? (n === 1 ? t('1 parte hecha') : t('{n} partes hechas', { n })) : t('Guía a fondo')}
        </span>
      </span>
      <Icon name="arrow" size={20} />
    </button>
  )
}

/** Ficha de la rejilla: el tablero desde tu lado y el nombre (y con qué color, si es un gambito). */
function GuideTile({ g, onOpen }: { g: GuideEntry; onOpen: (id: string) => void }) {
  const progress = useGuideProgress(g.id)
  const fen = useMemo(() => fenAfterSans(g.start), [g.start])
  const n = Object.keys(progress?.done ?? {}).length
  return (
    <button className="card flex h-full w-full flex-col items-center gap-2 p-3 text-center transition-transform active:scale-[0.99] sm:p-3" onClick={() => onOpen(g.id)} data-testid={`guide-${g.id}`}>
      <MiniBoard fen={fen} orientation={g.color} size={104} />
      <span className="font-display text-base font-bold leading-tight">{getLang() === 'en' ? g.nameEn : g.name}</span>
      {!g.against && <span className="text-sm text-gray-400">{g.color === 'white' ? t('Con blancas') : t('Con negras')}</span>}
      {n > 0 && (
        <span className="mt-auto flex items-center gap-1 text-sm font-bold text-gray-200">
          <RichIcon name="check" size={16} /> {n === 1 ? t('1 parte hecha') : t('{n} partes hechas', { n })}
        </span>
      )}
    </button>
  )
}

const OPENINGS = GUIDES.filter((g) => !g.against && !g.gambit)

function GuideGrid({ guides, onOpen }: { guides: GuideEntry[]; onOpen: (id: string) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {guides.map((g) => (
        <li key={g.id}>
          <GuideTile g={g} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  )
}

export function GuideCards({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section aria-labelledby="guides-title" data-tour="opening-guides">
      <h2 id="guides-title" className="mb-3 text-xl">
        {t('Aprende una a fondo')}
      </h2>
      {OPENINGS.length > 1 ? <GuideGrid guides={OPENINGS} onOpen={onOpen} /> : OPENINGS.map((g) => <GuideCard key={g.id} g={g} onOpen={onOpen} />)}
      <h2 className="mb-3 mt-5 text-xl">{t('Gambitos')}</h2>
      <GuideGrid guides={GUIDES.filter((g) => g.gambit)} onOpen={onOpen} />
      <div data-tour="opening-defences">
        <h2 className="mb-3 mt-5 text-xl">{t('¿Te juegan un gambito?')}</h2>
        <GuideGrid guides={GUIDES.filter((g) => g.against)} onOpen={onOpen} />
      </div>
    </section>
  )
}

/** Guías encontradas por el buscador, antes que las líneas sueltas. */
export function GuideResults({ guides, onOpen }: { guides: GuideEntry[]; onOpen: (id: string) => void }) {
  if (!guides.length) return null
  return (
    <div className="mb-2 space-y-2" data-testid="guide-results">
      {guides.map((g) => (
        <GuideCard key={g.id} g={g} onOpen={onOpen} />
      ))}
    </div>
  )
}
