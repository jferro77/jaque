import { useLayoutEffect, useRef, useState } from 'react'
import { getSetting, setSetting } from '../../lib/db'
import { EMPTY_PATH, BOSS_PUZZLES, PATH_XP, zigzag, type PathNode, type PathSave, type UnitView } from '../../lib/lessonPath'
import { PILLAR_RICH, TITLES, unitName, usePath } from './pathData'
import RichIcon, { type RichIconName } from '../../ui/RichIcon'
import Coach from '../../ui/Coach'
import { useTheme } from '../../ui/theme'
import { Chest, GameButton, GlowBar, StarBadge } from '../../ui/game'
import { confetti, flyXp, prefersReducedMotion } from '../../ui/juice'
import { award } from '../gamification/store'
import { PILLAR_LOOK, PILLAR_NAMES, pillarInk } from './look'

const BOSS_COLOR = 'var(--color-tactics)'
const CHEST_COLOR = 'var(--color-gold)'
import { t } from '../../i18n'

/**
 * Mapa-camino de un nivel (Diversión F4): unidades con nodos redondos en zigzag, el nodo actual destacado con el
 * entrenador al lado, un cofre a mitad de cada unidad y el jefe al final. Todo se puede abrir (sin muros).
 */
export default function LessonPath({
  level,
  onOpen,
  onBoss,
  onRepair,
}: {
  level: number
  onOpen: (lessonId: string) => void
  onBoss: (unitId: string) => void
  /** Repasar los ejercicios vencidos de una lección agrietada. */
  onRepair: (lessonId: string) => void
}) {
  const { view, reload } = usePath(level)
  const [sel, setSel] = useState<string | null>(null)
  const scrolled = useRef(false)
  const root = useRef<HTMLDivElement>(null)

  // Al entrar, el nodo actual queda a la vista (como mucho una vez por montaje).
  useLayoutEffect(() => {
    if (!view || scrolled.current) return
    scrolled.current = true
    const el = root.current?.querySelector<HTMLElement>('.g-node.is-current')
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top > window.innerHeight * 0.75) el.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [view])

  const openChest = async (unitId: string, el: Element | null) => {
    const cur = { ...EMPTY_PATH, ...(await getSetting<PathSave>('path', EMPTY_PATH)) }
    if (cur.chests.includes(unitId)) return
    await setSetting('path', { ...cur, chests: [...cur.chests, unitId].sort() })
    void confetti('small', el)
    flyXp(el, PATH_XP.chest)
    void award('chest', PATH_XP.chest, `chest:${unitId}`)
    window.setTimeout(reload, 900)
  }

  if (!view) return <div className="h-96" aria-busy="true" />
  if (!view.length) return null
  return (
    <div ref={root} className="space-y-6" data-testid="lesson-path" data-tour="lesson-path">
      {sel && <button className="fixed inset-0 z-10 cursor-default" aria-label={t('Cerrar')} onClick={() => setSel(null)} />}
      {view.map((u) => (
        <UnitBlock
          key={u.unit.id}
          u={u}
          sel={sel}
          onSel={(k) => setSel(sel === k ? null : k)}
          onOpen={onOpen}
          onBoss={onBoss}
          onRepair={onRepair}
          onChest={openChest}
        />
      ))}
    </div>
  )
}

const STEP = 96
const TOP = 70

function UnitBlock({
  u,
  sel,
  onSel,
  onOpen,
  onBoss,
  onRepair,
  onChest,
}: {
  u: UnitView
  sel: string | null
  onSel: (key: string) => void
  onOpen: (id: string) => void
  onBoss: (unitId: string) => void
  onRepair: (id: string) => void
  onChest: (unitId: string, el: Element | null) => void
}) {
  const { unit, nodes } = u
  const look = PILLAR_LOOK[unit.pillar] ?? PILLAR_LOOK.TAC
  const color = look.color
  const stars = nodes.reduce((s, n) => s + (n.kind === 'lesson' ? n.stars : 0), 0)
  const height = TOP + (nodes.length - 1) * STEP + 70
  const pts = nodes.map((_, i) => ({ x: 50 + zigzag(i) * 26, y: TOP + i * STEP }))
  const lastDone = nodes.reduce((k, n, i) => (n.state === 'done' ? i : k), -1)
  const line = (a: number, b: number) => pts.slice(a, b + 1).map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ')
  const cur = nodes.findIndex((n) => n.state === 'current')
  const name = unitName(unit.pillar, unit.part, unit.parts)
  return (
    <section aria-label={t('Unidad {n}: {name}', { n: unit.n, name })} style={{ '--c': color } as React.CSSProperties}>
      <div className="card g-unit-head flex items-center gap-3 p-3.5">
        <span className="min-w-0 flex-1">
          <span className="g-unit-kicker block text-xs font-bold" style={{ color: pillarInk(color) }}>
            {t('Unidad {n}', { n: unit.n })}
          </span>
          <span className="block font-display text-xl font-bold leading-tight">{name}</span>
          <GlowBar value={u.doneCount / unit.lessons.length} color={color} label={t('{done} de {total}', { done: u.doneCount, total: unit.lessons.length })} className="mt-2" />
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {u.mastered ? (
            <span className="flex items-center gap-1 text-sm font-bold" title={t('Unidad dominada')}>
              <RichIcon name="crown" color="var(--color-gold)" size={30} label={t('Unidad dominada')} />
            </span>
          ) : u.cracked > 0 ? (
            <span className="flex items-center gap-1 text-sm font-bold text-gray-300" title={t('Lecciones por reparar')}>
              <RichIcon name="crack" color={color} size={24} /> {u.cracked}
            </span>
          ) : null}
          <span className="figure flex items-center gap-1 text-sm tabular-nums" aria-label={t('{n} de {total} estrellas', { n: stars, total: unit.lessons.length * 3 })}>
            <RichIcon name="star" color="var(--color-gold)" size={18} />
            {stars}/{unit.lessons.length * 3}
          </span>
        </span>
      </div>
      <div className="g-path" style={{ height }}>
        <svg className="g-trail" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={line(0, nodes.length - 1)} vectorEffect="non-scaling-stroke" />
          {lastDone > 0 && <path className="is-lit" d={line(0, lastDone)} vectorEffect="non-scaling-stroke" />}
        </svg>
        {cur >= 0 && (
          <span className="pointer-events-none absolute" style={{ top: pts[cur].y - 30, [zigzag(cur) >= 0 ? 'left' : 'right']: '2%' }} aria-hidden="true">
            <Coach mood="anima" size={56} />
          </span>
        )}
        {nodes.map((n, i) => {
          const key = `${unit.id}:${n.kind}:${n.id}`
          return (
            <Node
              key={key}
              n={n}
              x={pts[i].x}
              y={pts[i].y}
              side={zigzag(i) >= 0 ? 'left' : 'right'}
              color={n.kind === 'boss' ? BOSS_COLOR : n.kind === 'chest' ? CHEST_COLOR : color}
              icon={PILLAR_RICH[unit.pillar] ?? 'star'}
              open={sel === key}
              onClick={() => onSel(key)}
            >
              {n.kind === 'lesson' ? (
                <LessonPop n={n} pillar={unit.pillar} onOpen={onOpen} onRepair={onRepair} />
              ) : n.kind === 'chest' ? (
                <ChestPop n={n} onChest={(el) => onChest(unit.id, el)} />
              ) : (
                <BossPop n={n} name={name} hasPractice={unit.practices.length > 0} onBoss={() => onBoss(unit.id)} />
              )}
            </Node>
          )
        })}
      </div>
    </section>
  )
}

function Node({
  n,
  x,
  y,
  side,
  color,
  icon,
  open,
  onClick,
  children,
}: {
  n: PathNode
  x: number
  y: number
  side: 'left' | 'right'
  color: string
  icon: RichIconName
  open: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  const paper = useTheme() === 'cuaderno'
  const cracked = n.kind === 'lesson' && n.cracked
  const glyph: RichIconName =
    n.kind === 'boss' ? 'castle' : n.kind === 'chest' ? (n.opened ? 'gift' : 'chest') : cracked ? 'crack' : n.state === 'done' ? 'check' : icon
  const todo = n.state === 'todo' && !(n.kind === 'chest' && n.ready)
  const size = n.kind === 'boss' ? 46 : n.state === 'current' ? 40 : 32
  const label =
    n.kind === 'lesson'
      ? `${TITLES.get(n.id) ?? n.id}${n.state === 'done' ? ` · ${t('{n} de 3 estrellas', { n: n.stars })}` : ''}${cracked ? ` · ${t('Toca repasar')}` : ''}`
      : n.kind === 'chest'
        ? n.opened
          ? t('Cofre abierto')
          : t('Cofre: +{xp} XP', { xp: PATH_XP.chest })
        : t('Jefe de la unidad')
  const tag =
    n.kind === 'chest' && !n.opened ? `+${PATH_XP.chest} XP` : n.kind === 'boss' ? t('Jefe') : cracked ? t('¡Se agrieta!') : null
  return (
    <>
      <button
        className={`g-node is-${n.state} ${todo ? 'is-todo' : ''} ${n.kind === 'boss' ? 'is-boss' : ''} ${n.kind === 'chest' ? 'is-chest' : ''} ${cracked ? 'is-cracked' : ''} ${open ? 'z-20' : 'z-[1]'}`}
        style={{ left: `${x}%`, top: y, '--c': color } as React.CSSProperties}
        aria-label={label}
        aria-expanded={open}
        aria-current={n.state === 'current' ? 'step' : undefined}
        data-kind={n.kind}
        data-state={n.state}
        onClick={onClick}
      >
        <span className="g-node-body">
          <span className="g-node-face">
            <RichIcon
              name={glyph}
              color={todo ? 'var(--color-gray-500)' : n.kind === 'chest' ? '#c27a3a' : n.kind === 'lesson' && n.state !== 'done' && !paper ? color : '#fff'}
              size={size}
            />
          </span>
        </span>
        {n.kind !== 'chest' && n.stars > 0 && (
          <span className="g-node-stars">
            <StarBadge stars={n.stars} size={13} animate={false} />
          </span>
        )}
        {n.state === 'current' && <span className="g-node-start">{n.kind === 'boss' ? t('¡A por él!') : n.kind === 'chest' ? t('¡Ábrelo!') : t('Empezar')}</span>}
        {tag && n.state !== 'current' && (
          <span className="g-node-tag" style={side === 'left' ? { right: 'calc(100% + 10px)' } : { left: 'calc(100% + 10px)' }}>
            {tag}
          </span>
        )}
      </button>
      {open && (
        <div className="g-pop card animate-pop space-y-3 p-4 text-center" style={{ top: y + (n.kind === 'boss' ? 60 : 50) }} role="dialog" aria-label={label}>
          {children}
        </div>
      )}
    </>
  )
}

function LessonPop({ n, pillar, onOpen, onRepair }: { n: Extract<PathNode, { kind: 'lesson' }>; pillar: string; onOpen: (id: string) => void; onRepair: (id: string) => void }) {
  return (
    <>
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: pillarInk((PILLAR_LOOK[pillar] ?? PILLAR_LOOK.TAC).color) }}>
        {PILLAR_NAMES[pillar]}
      </p>
      <p className="font-display text-lg font-bold leading-tight">{TITLES.get(n.id) ?? n.id}</p>
      {n.state === 'done' && (
        <div className="flex justify-center">
          <StarBadge stars={n.stars} size={22} animate={false} />
        </div>
      )}
      {n.cracked ? (
        <>
          <GameButton icon="repeat" onClick={() => onRepair(n.id)} className="w-full">
            {t('Reparar')}
          </GameButton>
          <button className="btn btn-ghost w-full" onClick={() => onOpen(n.id)}>
            {t('Abrir la lección')}
          </button>
        </>
      ) : (
        <GameButton icon={n.state === 'done' ? 'repeat' : 'star'} variant={n.state === 'done' ? 'ghost' : 'primary'} onClick={() => onOpen(n.id)} className="w-full">
          {n.state === 'done' ? (n.stars < 3 ? t('A por 3 estrellas') : t('Repetir')) : t('Empezar')}
        </GameButton>
      )}
    </>
  )
}

function ChestPop({ n, onChest }: { n: Extract<PathNode, { kind: 'chest' }>; onChest: (el: Element | null) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(n.opened)
  const loot = <span>+{PATH_XP.chest} XP</span>
  if (!n.ready && !n.opened)
    return (
      <>
        <div className="flex justify-center opacity-80">
          <RichIcon name="chest" color="#c27a3a" size={72} />
        </div>
        <p className="font-semibold">{t('Dentro: +{xp} XP', { xp: PATH_XP.chest })}</p>
        <p className="text-sm text-gray-400">{t('Se abre al terminar las lecciones de antes.')}</p>
      </>
    )
  return (
    <div ref={ref} className="flex flex-col items-center gap-1">
      <Chest
        open={open}
        size={88}
        contents={loot}
        onOpen={() => {
          setOpen(true)
          onChest(ref.current)
        }}
      />
      <p className="font-semibold">{open ? t('¡+{xp} XP para ti!', { xp: PATH_XP.chest }) : t('Toca el cofre: +{xp} XP', { xp: PATH_XP.chest })}</p>
    </div>
  )
}

function BossPop({ n, name, hasPractice, onBoss }: { n: Extract<PathNode, { kind: 'boss' }>; name: string; hasPractice: boolean; onBoss: () => void }) {
  return (
    <>
      <div className="flex items-center justify-center gap-3">
        <Coach mood={n.stars ? 'celebra' : 'piensa'} size={52} />
        <span className="text-left">
          <span className="block text-xs font-bold uppercase tracking-wide text-gray-400">{t('Jefe de la unidad')}</span>
          <span className="block font-display text-lg font-bold leading-tight">{name}</span>
        </span>
      </div>
      {n.stars > 0 && (
        <div className="flex justify-center">
          <StarBadge stars={n.stars} size={22} animate={false} />
        </div>
      )}
      <p className="flex items-center justify-center gap-2 text-sm font-semibold text-gray-300">
        <RichIcon name="puzzle" color="var(--color-tactics)" size={20} /> {BOSS_PUZZLES}
        <span aria-hidden="true">+</span>
        <RichIcon name={hasPractice ? 'knight' : 'target'} color="var(--color-endgames)" size={20} /> 1
        <span className="text-gray-400">· +{PATH_XP.boss} XP</span>
      </p>
      {!n.ready && n.stars === 0 && <p className="text-sm text-gray-400">{t('Mejor después de las lecciones de la unidad.')}</p>}
      <GameButton icon="castle" variant={n.ready || n.stars ? 'primary' : 'ghost'} onClick={onBoss} className="w-full">
        {n.stars ? t('Otra vez') : t('¡A por él!')}
      </GameButton>
    </>
  )
}
