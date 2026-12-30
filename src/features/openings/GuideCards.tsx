import { useMemo, useState } from 'react'
import { GUIDES, type GuideEntry } from '../../content/guideIndex'
import { OPENINGS } from '../../content/openingIndex'
import { fenAfterSans } from '../../lib/guide'
import { fromLevel } from '../../lib/openingPick'
import Icon from '../../ui/Icon'
import { IconTabs, type TabItem } from '../../ui/kit'
import RichIcon from '../../ui/RichIcon'
import { getLang, t } from '../../i18n'
import MiniBoard from '../board/MiniBoard'
import { useGuideProgress, useGuidesDone } from './guideStore'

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
function GuideTile({ g, n, onOpen }: { g: GuideEntry; /** Partes hechas. */ n: number; onOpen: (id: string) => void }) {
  const fen = useMemo(() => fenAfterSans(g.start), [g.start])
  return (
    <button className="card flex h-full w-full flex-col items-center gap-2 p-3 text-center transition-transform active:scale-[0.99] sm:p-3" onClick={() => onOpen(g.id)} data-testid={`guide-${g.id}`}>
      <MiniBoard fen={fen} orientation={g.color} size={104} />
      <span className="font-display text-base font-bold leading-tight">{getLang() === 'en' ? g.nameEn : g.name}</span>
      {g.gambit && <span className="text-sm text-gray-400">{g.color === 'white' ? t('Con blancas') : t('Con negras')}</span>}
      {n > 0 && (
        <span className="mt-auto flex items-center gap-1 text-sm font-bold text-gray-200">
          <RichIcon name="check" size={16} /> {n === 1 ? t('1 parte hecha') : t('{n} partes hechas', { n })}
        </span>
      )}
    </button>
  )
}

type Shelf = 'blancas' | 'e4' | 'd4' | 'gambitos'
const shelfOf = (g: GuideEntry): Shelf => (g.gambit || g.against ? 'gambitos' : g.color === 'white' ? 'blancas' : g.start.startsWith('d4') ? 'd4' : 'e4')
/** Nivel del repertorio con el que se empieza; las que no tienen, en medio. Las que te encuentras (`met`), después de las que eliges. */
const levelOf = (g: GuideEntry) => {
  const o = OPENINGS.find((x) => x.guide === g.id)
  return g.met ? 9 : o?.reps ? fromLevel(o) : 3
}
const SHELVES: Record<Shelf, GuideEntry[]> = { blancas: [], e4: [], d4: [], gambitos: [] }
for (const g of GUIDES) SHELVES[shelfOf(g)].push(g)
for (const k of ['blancas', 'e4', 'd4'] as const) SHELVES[k].sort((a, b) => levelOf(a) - levelOf(b))

const TABS: TabItem<Shelf>[] = [
  { id: 'blancas', label: t('Con blancas'), icon: 'crown' },
  { id: 'e4', label: t('Contra 1.e4'), icon: 'knight' },
  { id: 'd4', label: t('Contra 1.d4'), icon: 'rook' },
  { id: 'gambitos', label: t('Gambitos'), icon: 'flame' },
]
/** Las que caben de un vistazo; el resto, con un botón (que no esconde solo dos). */
const SHOWN = 6
const TAB_KEY = 'jaque:guides-tab'
const savedTab = (): Shelf => {
  const v = localStorage.getItem(TAB_KEY)
  return TABS.find((x) => x.id === v)?.id ?? 'blancas'
}

function GuideGrid({ guides, done, onOpen }: { guides: GuideEntry[]; done: Record<string, number>; onOpen: (id: string) => void }) {
  const [all, setAll] = useState(false)
  // Las empezadas, delante.
  const list = [...guides].sort((a, b) => Number(!!done[b.id]) - Number(!!done[a.id]))
  const cut = !all && list.length > SHOWN + 2
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(cut ? list.slice(0, SHOWN) : list).map((g) => (
          <li key={g.id}>
            <GuideTile g={g} n={done[g.id] ?? 0} onOpen={onOpen} />
          </li>
        ))}
      </ul>
      {cut && (
        <button className="btn mt-3 min-h-11 w-full" onClick={() => setAll(true)} data-testid="guides-all">
          {t('Ver las {n}', { n: list.length })}
        </button>
      )}
    </>
  )
}

export function GuideCards({ onOpen }: { onOpen: (id: string) => void }) {
  const [tab, setTab] = useState(savedTab)
  const done = useGuidesDone()
  const pick = (id: Shelf) => {
    localStorage.setItem(TAB_KEY, id)
    setTab(id)
  }
  return (
    <section aria-labelledby="guides-title" data-tour="opening-guides" className="space-y-3">
      <h2 id="guides-title" className="text-xl">
        {t('Aprende una a fondo')}
      </h2>
      <IconTabs items={TABS} active={tab} onPick={pick} color="var(--color-openings)" label={t('Aprende una a fondo')} />
      {done && <GuideGrid key={tab} guides={SHELVES[tab].filter((g) => !g.against)} done={done} onOpen={onOpen} />}
      {done && tab === 'gambitos' && (
        <div data-testid="guide-defences">
          <h2 className="mb-3 mt-5 text-xl">{t('¿Te juegan un gambito?')}</h2>
          <GuideGrid guides={GUIDES.filter((g) => g.against)} done={done} onOpen={onOpen} />
        </div>
      )}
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
