import { useEffect, useState } from 'react'
import { ScreenTitle } from '../../ui/game'
import { t } from '../../i18n'
import { itemProgress, itemsOf, KINDS, owns, ITEMS, type Item, type ItemKind } from '../../lib/collection'
import { CollectTile, GlowBar, LevelBadge } from '../../ui/game'
import { juice } from '../../ui/juice'
import { useEquipped } from '../../ui/cosmetics'
import { CoachSays, SectionHead } from '../../ui/kit'
import type { IconName } from '../../ui/Icon'
import { useGami } from '../gamification/store'
import { equip } from './collectionStore'
import { getSeen, markSeen } from './seen'
import { ItemArt } from './look'
import { kindLabel, needLabel } from './labels'

const KIND_ICON: Record<ItemKind, { icon: IconName; color: string }> = {
  board: { icon: 'analysis', color: 'var(--color-strategy)' },
  pieces: { icon: 'knight', color: 'var(--color-tactics)' },
  coach: { icon: 'account', color: 'var(--color-calc)' },
  frame: { icon: 'diamond', color: 'var(--color-gold)' },
}

/** Diversión F7: vitrina de desbloqueables. Se ganan jugando; lo conseguido se equipa con un toque. */
export default function CollectionPage() {
  const g = useGami()
  // Lo «nuevo» se fija al entrar; al salir, todo queda visto.
  const [seen] = useState(getSeen)
  useEffect(() => () => markSeen(), [])
  const worn: Record<ItemKind, string> = {
    board: useEquipped('board'),
    pieces: useEquipped('pieces'),
    coach: useEquipped('coach'),
    frame: useEquipped('frame'),
  }
  if (!g) return <p className="text-gray-400">{t('Cargando…')}</p>
  const { level, collection, collect } = g
  const got = ITEMS.filter((i) => owns(collection, i, collect)).length
  const pick = (item: Item, el: HTMLElement) => {
    if (!owns(collection, item, collect)) return juice('wrong', { el })
    if (worn[item.kind] === item.value) return
    juice('tap', { el })
    void equip(item.kind, item.value)
  }
  return (
    <div className="space-y-6">
      <ScreenTitle icon="gift" color="var(--color-gold)" title={t('Vitrina')} />
      <section className="card flex items-center gap-5" data-testid="collection-hero">
        <LevelBadge level={level.level} glyph={level.tier.glyph} color={level.tier.color} frame={worn.frame} size={96} />
        <div className="min-w-0 flex-1 space-y-2">
          <p className="figure text-3xl leading-none">{t('Nivel {n}', { n: level.level })}</p>
          <p className="text-sm font-bold text-gray-400">{t(level.tier.name)}</p>
          <GlowBar value={level.progress} color={level.tier.color} label={t('Nivel {n}', { n: level.level })} />
          <p className="text-xs font-semibold text-gray-400 tabular-nums">{t('{n} XP para el nivel {next}', { n: level.nextAt - g.xp.total, next: level.level + 1 })}</p>
        </div>
        <p className="shrink-0 text-center">
          <span className="figure block text-2xl leading-none">
            {got}/{ITEMS.length}
          </span>
          <span className="text-xs font-semibold text-gray-400">{t('conseguidos')}</span>
        </p>
      </section>
      <CoachSays mood="explica" size={44}>
        {t('Todo se gana jugando: toca lo que tengas para ponértelo.')}
      </CoachSays>
      {KINDS.map((kind) => (
        <section key={kind} className="space-y-3" data-testid={`collection-${kind}`}>
          <SectionHead icon={KIND_ICON[kind].icon} color={KIND_ICON[kind].color}>
            {kindLabel(kind)}
          </SectionHead>
          <div className="grid grid-cols-3 gap-3 pt-1 sm:grid-cols-4 lg:grid-cols-6">
            {itemsOf(kind).map((item) => {
              const mine = owns(collection, item, collect)
              const at = collection.unlocked[item.id]
              return (
                <CollectTile
                  key={item.id}
                  name={t(item.name)}
                  locked={!mine}
                  on={worn[kind] === item.value}
                  fresh={mine && !!item.need && (at === undefined || at > seen)}
                  need={item.need && needLabel(item.need)}
                  progress={itemProgress(item, collect)}
                  onClick={(el) => pick(item, el)}
                >
                  <ItemArt item={item} level={level.level} />
                </CollectTile>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
