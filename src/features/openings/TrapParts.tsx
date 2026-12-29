import { useMemo, useState, type ReactNode } from 'react'
import { FEW_GAMES, fenAfterSans, sansOf, trapBite, trapKey, trapLines, trapSan, trapShare, type Guide, type GuideStats, type GuideTrap } from '../../lib/guide'
import { openingXp } from '../../lib/xp'
import { t } from '../../i18n'
import { GameButton } from '../../ui/game'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { CoachSays } from '../../ui/kit'
import RichIcon, { type RichIconName } from '../../ui/RichIcon'
import MiniBoard from '../board/MiniBoard'
import { award } from '../gamification/store'
import { plyLabel } from './explorerData'
import { EndFrame, PartList } from './GuideParts'
import { AvoidRun, costText, LineRun } from './GuideRun'
import { learnGuideLine, markGuidePart, repLine } from './guideStore'

/*
 * Trampas a propósito (docs/tandas/trampas.md): las que pones tú, con lo que cuestan si no pican, y las que te ponen a ti.
 * Se juegan con las mismas pantallas que las líneas de la guía.
 */

const OK = 'var(--color-ok)'
const BAD = 'var(--color-coral)'
const GOLD = 'var(--color-gold)'

/** Cuántos pican, en una barra. Con pocas partidas no se da cifra: se dice. */
export function Bites({ share, theirs }: { share: { pct: number; of: number } | null; theirs?: boolean }) {
  if (!share || share.of < FEW_GAMES)
    return <span className="mt-1 block text-sm text-gray-400">{share?.of === 1 ? t('Solo la hemos visto en 1 partida: no se sabe cuántos pican') : share ? t('Solo la hemos visto en {n} partidas: no se sabe cuántos pican', { n: share.of }) : t('No la hemos visto en partidas: no se sabe cuántos pican')}</span>
  return (
    <span className="mt-1 flex items-center gap-2 text-sm text-gray-400">
      <span className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-gray-700" aria-hidden="true">
        <span className="block h-full rounded-full" style={{ width: `${share.pct}%`, background: theirs ? BAD : OK }} />
      </span>
      {theirs ? t('Caen {n} de cada 100', { n: share.pct }) : t('Pican {n} de cada 100', { n: share.pct })}
    </span>
  )
}

export function TrapList({ guide, stats, done, onPart }: { guide: Guide; stats: GuideStats; done: Record<string, number>; onPart: (key: string) => void }) {
  const groups = [
    { theirs: false, title: t('Las que pones tú'), hint: t('Un cebo no suele ser la mejor jugada: mira lo que cuesta si no pican.') },
    { theirs: true, title: t('Las que te ponen a ti'), hint: '' },
  ]
  return (
    <div className="space-y-4" data-testid="trap-list">
      {groups.map(({ theirs, title, hint }) => {
        const traps = guide.traps!.filter((x) => !!x.theirs === theirs)
        if (!traps.length) return null
        return (
          <section key={title} className="space-y-2">
            <h2 className="flex items-center gap-2 text-xl">
              <RichIcon name={theirs ? 'crack' : 'trap'} size={28} /> {title}
            </h2>
            {hint && <p className="text-sm text-gray-400">{hint}</p>}
            <PartList
              guide={guide}
              done={done}
              onPart={onPart}
              items={traps.map((x) => ({
                key: trapKey(x),
                title: x.title,
                fen: fenAfterSans(trapSan(x)),
                mark: plyLabel(sansOf(x.after).length, x.bait),
                bad: theirs,
                extra: <Bites share={trapShare(stats, x)} theirs={theirs} />,
              }))}
            />
          </section>
        )
      })}
    </div>
  )
}

/** Un momento de la trampa: tablero, jugada y una frase. */
function Scene({ icon, color, label, move, fen, guide, children }: { icon: RichIconName; color: string; label: string; move: string; fen: string; guide: Guide; children: ReactNode }) {
  return (
    <li className="card flex items-center gap-3 p-3 sm:p-3" style={{ borderLeft: `5px solid ${color}` }}>
      <MiniBoard fen={fen} orientation={guide.color} size={104} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-sm font-bold text-gray-300">
          <RichIcon name={icon} size={20} /> {label}
        </p>
        <p className="figure text-xl leading-tight">{move}</p>
        <div className="mt-0.5 text-[15px] leading-snug text-gray-200">{children}</div>
      </div>
    </li>
  )
}

export function TrapRun({ guide, stats, trap, next, onExit, onPart, onPlay }: { guide: Guide; stats: GuideStats; trap: GuideTrap; next?: GuideTrap; onExit: () => void; onPart: (key: string) => void; onPlay: (san: string) => void }) {
  const [phase, setPhase] = useState<'look' | 'fall' | 'safe' | 'dodge' | 'ready' | 'recall' | 'done'>('look')
  const [score, setScore] = useState<{ ok: number; total: number } | null>(null)
  const lines = useMemo(() => trapLines(guide, trap), [guide, trap])
  const base = trapSan(trap)
  const at = sansOf(base).length
  const [fall, dodge] = [sansOf(trap.fall), sansOf(trap.dodge)]
  const share = trapShare(stats, trap)
  const bite = trapBite(trap)
  const finish = (saved?: Promise<unknown>) => {
    setPhase('done')
    juice('level')
    void Promise.resolve(saved)
      .then(() => markGuidePart(guide.id, trapKey(trap)))
      .catch((e) => console.error('[jaque] Trampa:', e))
  }

  if (phase === 'look')
    return (
      <div className="mx-auto max-w-xl space-y-3" data-testid="trap-look">
        <div className="flex items-center gap-2">
          <button className="btn btn-ghost -ml-2 min-h-11 shrink-0 px-2.5" aria-label={t('Volver a la guía')} onClick={onExit}>
            <Icon name="back" size={20} />
          </button>
          <RichIcon name={trap.theirs ? 'crack' : 'trap'} size={36} />
          <h1 className="min-w-0 flex-1 text-xl leading-tight">{trap.title}</h1>
        </div>
        <ol className="space-y-2">
          <Scene icon="trap" color={GOLD} label={trap.theirs ? t('Su cebo') : t('El cebo')} move={plyLabel(at - 1, trap.bait)} fen={fenAfterSans(base)} guide={guide}>
            {trap.text}
          </Scene>
          <Scene icon={trap.theirs ? 'crack' : 'party'} color={trap.theirs ? BAD : OK} label={trap.theirs ? t('Si picas') : t('Si pica')} move={plyLabel(bite.ply, bite.move)} fen={fenAfterSans(`${base} ${trap.fall}`)} guide={guide}>
            {trap.win}
            <Bites share={share} theirs={trap.theirs} />
          </Scene>
          <Scene icon={trap.theirs ? 'check' : 'scales'} color={trap.theirs ? OK : 'var(--color-gray-500)'} label={trap.theirs ? t('Lo bueno') : t('Si no pica')} move={plyLabel(at, dodge[0])} fen={fenAfterSans(`${base} ${trap.dodge}`)} guide={guide}>
            {trap.safe}
          </Scene>
        </ol>
        {!trap.theirs && (
          <p className="rounded-[14px] bg-gray-700/40 px-3 py-2 text-sm text-gray-300" data-testid="trap-cost">
            {trap.best === trap.bait ? t('Esta vez el cebo es también la mejor jugada.') : t('Lo mejor aquí es {move}.', { move: plyLabel(at - 1, trap.best!) })}{' '}
            {trap.best === trap.bait ? '' : trap.cost! < 10 ? t('El cebo vale casi lo mismo.') : costText(trap.cost!)}
          </p>
        )}
        <GameButton icon="bolt" className="w-full" onClick={() => setPhase('fall')}>
          {trap.theirs ? t('Aprender a no picar') : t('Poner la trampa')}
        </GameButton>
      </div>
    )

  if (trap.theirs && phase !== 'done')
    return (
      <AvoidRun
        guide={guide}
        avoid={{ id: trap.id, depth: 1, title: trap.title, after: base, bad: fall[0], reply: fall.slice(1).join(' '), text: trap.win, good: dodge[0], why: trap.safe }}
        onExit={onExit}
        onDone={() => finish()}
      />
    )

  if (phase === 'safe' || phase === 'ready')
    return (
      <EndFrame title={trap.title} san={phase === 'safe' ? base : lines.fall.san} guide={guide} onExit={onExit}>
        {phase === 'safe' ? (
          <CoachSays mood="explica" tone="brand" title={t('¿Y si no pica?')} size={44}>
            <p>{t('Volvemos al cebo. Esta vez contesta bien.')}</p>
          </CoachSays>
        ) : (
          <CoachSays mood="anima" tone="brand" title={t('Ahora tú, sin ayuda')} size={44}>
            <p>{t('Pon el cebo y castiga, de memoria.')}</p>
          </CoachSays>
        )}
        <GameButton icon={phase === 'safe' ? 'bolt' : 'brain'} onClick={() => setPhase(phase === 'safe' ? 'dodge' : 'recall')}>
          {t('¡Vamos!')}
        </GameButton>
      </EndFrame>
    )

  if (phase !== 'done')
    return (
      <LineRun
        key={phase}
        guide={lines.guide}
        line={phase === 'dodge' ? lines.dodge : lines.fall}
        mode={phase === 'recall' ? 'recall' : 'learn'}
        start={phase === 'dodge' ? lines.dodge.from : lines.fall.from}
        title={trap.title}
        chip={<p className="text-sm text-gray-400">{phase === 'dodge' ? t('Si no pica') : t('Trampa')}</p>}
        onExit={onExit}
        onDone={(errors) => {
          if (phase === 'fall') return setPhase('safe')
          if (phase === 'dodge') return setPhase('ready')
          const total = lines.fall.san.split(' ').filter((_, i) => i >= lines.fall.from && (i % 2 === 0) === (guide.color === 'white')).length
          setScore({ ok: total - errors.size, total })
          void award('opening', openingXp(total - errors.size), repLine(guide, lines.fall).id, { oncePerDay: true })
          finish(learnGuideLine(guide, lines.fall, errors).then(() => learnGuideLine(guide, lines.dodge, new Set())))
        }}
      />
    )

  return (
    <EndFrame title={trap.title} san={trap.theirs ? `${base} ${trap.dodge}` : lines.fall.san} guide={guide} onExit={onExit}>
      <CoachSays mood="celebra" tone="ok" title={trap.theirs ? t('¡Ya no te pillan!') : t('¡Trampa lista!')} size={44}>
        {score && (
          <p className="figure text-2xl text-ok">
            {score.ok}/{score.total}
          </p>
        )}
        <p>{trap.theirs ? trap.safe : t('Ya está en tu repertorio. Ponla de vez en cuando: si no pican, sigues jugando.')}</p>
      </CoachSays>
      <div data-testid="part-done">
        <GameButton icon="bolt" className="w-full" onClick={next ? () => onPart(trapKey(next)) : onExit}>
          {next ? t('Siguiente: {name}', { name: next.title }) : t('Volver a la guía')}
        </GameButton>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => onPlay(trap.theirs ? `${base} ${trap.dodge}` : `${base} ${trap.fall}`)}>
          <Icon name="swords" size={18} /> {t('Seguir jugando')}
        </button>
        <button className="btn" onClick={() => (setScore(null), setPhase('look'))}>
          <Icon name="refresh" size={18} /> {t('Repetir')}
        </button>
      </div>
    </EndFrame>
  )
}
