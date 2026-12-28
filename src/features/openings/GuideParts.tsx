import { useMemo, type ReactNode } from 'react'
import { FEW_GAMES, fenAfterSans, type Guide } from '../../lib/guide'
import type { Mastery } from '../../lib/openingBook'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'
import { t } from '../../i18n'
import MiniBoard from '../board/MiniBoard'
import { MASTERY } from './guideLevels'
import { RunFrame } from './GuideRun'

/* Piezas comunes de la guía de una apertura y de la ficha de un repertorio. */

export interface Item {
  key: string
  title: string
  fen: string
  /** Jugada que la distingue. */
  mark?: string
  bad?: boolean
  extra?: ReactNode
  /** Cómo la llevas (solo las líneas); sin él, se marca si está hecha. */
  state?: Mastery
}

export function PartList({ items, guide, done = {}, onPart }: { items: Item[]; guide: Pick<Guide, 'color'>; done?: Record<string, number>; onPart: (key: string) => void }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {items.map((it) => {
        // «3…Cf6: Dos Caballos» con la jugada ya encima: solo el nombre.
        const title = it.mark && it.title.startsWith(it.mark) ? it.title.slice(it.mark.length).replace(/^:? /, '') : it.title
        const look = it.state && it.state !== 'new' ? MASTERY[it.state] : null
        return (
          <li key={it.key}>
            <button
              className="flex h-full w-full items-center gap-3 rounded-[14px] bg-gray-800 p-2.5 text-left ring-1 ring-inset ring-gray-700 transition-transform active:scale-[0.99]"
              onClick={() => onPart(it.key)}
              data-testid={`part-${it.key}`}
              data-state={it.state}
            >
              <MiniBoard fen={it.fen} orientation={guide.color} size={72} />
              <span className="min-w-0 flex-1">
                {it.mark && <span className={`figure block text-lg leading-tight ${it.bad ? 'text-coral' : 'text-gray-100'}`}>{it.mark}</span>}
                {title && <span className="block text-[15px] font-semibold leading-snug">{title}</span>}
                {it.extra}
              </span>
              {look ? (
                <RichIcon name={look.icon} color={look.color} size={24} label={look.one} />
              ) : !it.state && done[it.key] ? (
                <RichIcon name="check" size={24} label={t('Hecha')} />
              ) : (
                <Icon name="arrow" size={18} className="text-gray-400" />
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Cuántos rivales la juegan, en una barra. */
export function Share({ share }: { share: { pct: number; of: number } | null }) {
  if (!share) return null
  return (
    <span className="mt-1 flex items-center gap-2 text-sm text-gray-400">
      <span className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-gray-700" aria-hidden="true">
        <span className="block h-full rounded-full bg-openings" style={{ width: `${share.pct}%` }} />
      </span>
      <span>
        {share.pct < 1 ? t('Muy rara') : t('{n} de cada 100', { n: share.pct })}
        {share.of < FEW_GAMES && share.pct >= 1 && ` · ${t('pocos datos')}`}
      </span>
    </span>
  )
}

/** Posición final con lo que toca después. `fen`: si no se acaba tras `san`. */
export function EndFrame({ title, san, fen, guide, onExit, children }: { title: string; san: string; fen?: string; guide: Pick<Guide, 'color'>; onExit: () => void; children: ReactNode }) {
  const end = useMemo(() => fen ?? fenAfterSans(san), [san, fen])
  return (
    <RunFrame title={title} progress={1} onExit={onExit} board={<MiniBoard fen={end} orientation={guide.color} size={240} className="mx-auto" />}>
      {children}
    </RunFrame>
  )
}
