import { useEffect, useRef, useState } from 'react'
import { t } from '../../i18n'
import { nextByLevel, type Item } from '../../lib/collection'
import { levelFor, tierOf } from '../../lib/playerLevel'
import { GameButton, LevelBadge } from '../../ui/game'
import { confetti, juice } from '../../ui/juice'
import { useEquipped } from '../../ui/cosmetics'
import { XP_EVENT, type XpAward } from '../gamification/store'
import { GO_EVENT } from '../gamification/notify'
import { equip } from './collectionStore'
import { ItemArt } from './look'
import { itemTitle, needLabel } from './labels'

interface Shown {
  level: number
  /** Niveles subidos de golpe. */
  gained: number
  total: number
  items: Item[]
}

/**
 * Diversión F7: celebración a pantalla completa al subir de nivel (en cualquier pantalla). Emblema nuevo, lo que
 * se ha desbloqueado (con «Ponérmelo») y la siguiente meta, para que tras el premio se vea a dónde ir.
 * Los desbloqueables sin subida de nivel salen como aviso (`Toasts`).
 */
export default function LevelUp() {
  const [shown, setShown] = useState<Shown | null>(null)
  const [worn, setWorn] = useState<string[]>([])
  const frame = useEquipped('frame')
  const card = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<XpAward | undefined>).detail
      if (!d?.levels?.length || !d.data) return
      setWorn([])
      setShown({ level: d.levels[d.levels.length - 1], gained: d.levels.length, total: d.data.xp.total, items: d.items ?? [] })
    }
    window.addEventListener(XP_EVENT, on)
    return () => window.removeEventListener(XP_EVENT, on)
  }, [])

  useEffect(() => {
    if (!shown) return
    juice('level', { el: card.current })
    void confetti('big')
    btn.current?.querySelector('button')?.focus()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setShown(null)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [shown])

  if (!shown) return null
  const tier = tierOf(shown.level)
  const newTier = tierOf(shown.level - shown.gained).id !== tier.id
  const info = levelFor(shown.total)
  const prize = nextByLevel(shown.level)
  const close = () => setShown(null)
  return (
    <div className="g-levelup" role="dialog" aria-modal="true" aria-labelledby="levelup-title" onClick={close} data-testid="level-up">
      <div ref={card} className="g-levelup-card" style={{ ['--c' as string]: tier.color }} onClick={(e) => e.stopPropagation()}>
        <span className="g-levelup-rays" aria-hidden="true" />
        <div className="relative space-y-4">
          <p className="text-sm font-black uppercase tracking-widest text-gray-400">{t('¡Subes de nivel!')}</p>
          <div className="flex justify-center">
            <LevelBadge level={shown.level} glyph={tier.glyph} color={tier.color} frame={frame} size={120} />
          </div>
          <h2 id="levelup-title" className="figure text-4xl leading-none">
            {t('Nivel {n}', { n: shown.level })}
          </h2>
          <p className="font-bold" style={{ color: tier.color }}>
            {newTier ? t('Nuevo rango: {name}', { name: t(tier.name) }) : t(tier.name)}
            {shown.gained > 1 && <span className="text-gray-400"> · {t('+{n} niveles', { n: shown.gained })}</span>}
          </p>
          {shown.items.length > 0 && (
            <ul className="space-y-2 text-left" aria-label={t('Desbloqueado')}>
              {shown.items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 rounded-[12px] bg-gray-900 p-2">
                  <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden">
                    <ItemArt item={i} size={46} level={shown.level} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold uppercase text-brand">{t('¡Desbloqueado!')}</span>
                    <span className="block truncate text-sm font-extrabold">{itemTitle(i)}</span>
                  </span>
                  <button
                    className="btn shrink-0 px-3 py-1.5 text-sm"
                    disabled={worn.includes(i.id)}
                    onClick={() => {
                      void equip(i.kind, i.value)
                      setWorn((w) => [...w, i.id])
                    }}
                  >
                    {worn.includes(i.id) ? t('Puesto') : t('Ponérmelo')}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="text-sm font-semibold text-gray-400">
            {t('Siguiente: nivel {n} en {xp} XP', { n: info.level + 1, xp: info.nextAt - shown.total })}
            {prize?.need && (
              <>
                <br />
                {needLabel(prize.need)}: {itemTitle(prize)}
              </>
            )}
          </p>
          <div ref={btn}>
            <GameButton onClick={close}>{t('¡Seguir!')}</GameButton>
          </div>
          <button
            className="btn-ghost btn w-full"
            onClick={() => {
              close()
              window.dispatchEvent(new CustomEvent(GO_EVENT, { detail: 'collection' }))
            }}
          >
            {t('Ver vitrina')}
          </button>
        </div>
      </div>
    </div>
  )
}
