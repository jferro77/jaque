import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { defenceOf, guidesAfter } from '../../content/guideIndex'
import { loadGuide, type LoadedGuide } from '../../content/guides'
import type { Color } from '../../lib/chess'
import {
  DEPTHS,
  FEW_GAMES,
  fenAfterSans,
  gameKey,
  gameTitle,
  guideParts,
  mistakeLines,
  nextPart,
  prefix,
  replyShare,
  sansOf,
  trapKey,
  type Depth,
  type Guide,
  type GuideLine,
  type GuidePart,
  type GuideProgress,
  type GuideStats,
} from '../../lib/guide'
import type { Mastery } from '../../lib/openingBook'
import { localSan } from '../../lib/openings'
import { newSessionId, nextCombo, type SessionResult } from '../../lib/session'
import { openingXp } from '../../lib/xp'
import { ComboBadge, GameButton, GlowBar } from '../../ui/game'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { CoachSays, HeroCard, IconTabs, type TabItem } from '../../ui/kit'
import Notice from '../../ui/Notice'
import RichIcon from '../../ui/RichIcon'
import { recoverPart } from '../../lib/staleApp'
import { t } from '../../i18n'
import MiniBoard from '../board/MiniBoard'
import SessionEnd from '../gamification/SessionEnd'
import { award } from '../gamification/store'
import { pillarSoft as soft } from '../lessons/look'
import { EndFrame, PartList, Share } from './GuideParts'
import { GuideCard } from './GuideCards'
import { AvoidRun, LineRun, PlanRun } from './GuideRun'
import { plyLabel } from './explorerData'
import { LEVELS } from './guideLevels'
import HonestCard from './HonestCard'
import ModelGameRun from './ModelGameRun'
import { learnGuideLine, markGuidePart, repLine, setGuideDepth, useGuideProgress } from './guideStore'
import { parseRecall, recallPart, SURPRISE_PART, usePractice, useYourGames, type LineState } from './openingPractice'
import { MasteryCard, YourGamesCard } from './PracticeCards'
import RecallRun from './RecallRun'
import SurpriseRun from './SurpriseRun'
import { TrapList, TrapRun } from './TrapParts'

/*
 * Guía a fondo de una apertura (docs/plan-aperturas.md): eliges cómo de en serio vas y juegas tú las jugadas mientras
 * el entrenador cuenta qué busca cada una. Todo sale de src/content/guides/<id>.json; vale para cualquier apertura.
 */

const OPENINGS = 'var(--color-openings)'
/** Parte especial de la dirección: la tanda de castigos. */
const PUNISH = 'castigo'
const PUNISH_MAX = 6

const partTitle = (p: GuidePart) => (p.kind === 'line' ? p.line.name : p.kind === 'plan' ? p.plan.title : p.avoid.title)

interface Nav {
  /** Lo que se está estudiando (clave de `guideParts`, «castigo», «sorpresa» o `recallPart`); sin él, la portada de la guía. */
  part?: string
  /** Nivel del usuario: el del rival que se sale del guion. */
  level: number
  onPart: (part?: string) => void
  onExit: () => void
  /** Abrir otra guía: la defensa de este gambito o el gambito que se defiende. */
  onGuide: (id: string) => void
  onPlay: (fen: string, color: Color, title: string) => void
  /** Abrir una de tus partidas por una jugada. */
  onGame: (id: string, ply: number) => void
}

export default function OpeningGuide({ id, ...nav }: Nav & { id: string }) {
  const { onExit } = nav
  const [data, setData] = useState<LoadedGuide | null>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const progress = useGuideProgress(id)
  useEffect(() => {
    loadGuide(id).then(setData, (e) => {
      console.error('[jaque] Guía:', e)
      if (!recoverPart(e)) setFailed(true)
    })
  }, [id, attempt])

  if (failed)
    return (
      <Notice
        title={t('No se pudo cargar la guía')}
        actions={[
          { label: t('Reintentar'), primary: true, onClick: () => (setFailed(false), setAttempt((n) => n + 1)) },
          { label: t('Volver'), onClick: onExit },
        ]}
      >
        {t('Comprueba la conexión e inténtalo de nuevo.')}
      </Notice>
    )
  if (data === undefined || !progress) return <p className="text-gray-400">{t('Cargando…')}</p>
  if (data === null)
    return (
      <Notice title={t('Esa guía no existe')} icon="openings" actions={[{ label: t('Ir a Aperturas'), primary: true, onClick: onExit }]}>
        {t('Puede que el enlace esté mal escrito.')}
      </Notice>
    )

  return <Loaded {...data} progress={progress} {...nav} />
}

/** La pestaña abierta de cada guía: se queda al volver de una parte. */
const lastTab = new Map<string, Tab>()

function Loaded({ guide, stats, progress, part, level, onPart, onExit, onGuide, onPlay, onGame }: LoadedGuide & Nav & { progress: GuideProgress }) {
  const practice = usePractice(guide)
  const games = useYourGames(practice?.book)
  const depth = (progress.depth || 1) as Depth
  const [tab, setTabState] = useState<Tab>(part?.startsWith('t:') ? 'traps' : (lastTab.get(guide.id) ?? 'if'))
  const setTab = (next: Tab) => (lastTab.set(guide.id, next), setTabState(next))
  if (!practice) return <p className="text-gray-400">{t('Cargando…')}</p>
  const play = (fen: string) => onPlay(fen, guide.color, guide.name)
  const lines = practice.lines.filter((l) => l.line.depth <= depth)
  const openLine = (l: LineState) => onPart(l.state === 'new' ? `l:${l.line.id}` : recallPart(l.line, l.line.from))
  if (part === SURPRISE_PART)
    return <SurpriseRun practice={practice} stats={stats} seen={progress.done} level={level} onExit={() => onPart()} onPlay={play} onLearn={(line) => onPart(`l:${line.id}`)} />
  const recall = part ? parseRecall(part, guide.lines) : null
  if (recall) return <RecallRun key={part} practice={practice} {...recall} lines={lines} onExit={() => onPart()} onLine={openLine} onPlay={play} />
  if (part === PUNISH) return <PunishRun guide={guide} depth={depth} done={progress.done} onExit={() => onPart()} />
  const gameAt = guide.games?.findIndex((g) => gameKey(g) === part) ?? -1
  if (gameAt >= 0) {
    const game = guide.games![gameAt]
    const more = guide.games![gameAt + 1]
    return (
      <ModelGameRun
        key={part}
        guide={guide}
        game={game}
        more={more && { title: gameTitle(more), onOpen: () => onPart(gameKey(more)) }}
        onExit={() => onPart()}
        onDone={() => void markGuidePart(guide.id, gameKey(game)).catch((e) => console.error('[jaque] Guía:', e))}
      />
    )
  }
  const trapAt = guide.traps?.findIndex((x) => trapKey(x) === part) ?? -1
  if (trapAt >= 0)
    return (
      <TrapRun
        key={part}
        guide={guide}
        stats={stats}
        trap={guide.traps![trapAt]}
        next={guide.traps!.find((x, i) => i !== trapAt && !progress.done[trapKey(x)])}
        onExit={() => onPart()}
        onPart={onPart}
        onPlay={(san) => play(fenAfterSans(san))}
      />
    )
  const all = guideParts(guide, 3)
  const current = part ? all.find((p) => p.key === part) : undefined
  if (current) {
    // Al acabar se ofrece lo siguiente del nivel elegido (o del de la parte, si es más alto).
    const parts = guideParts(guide, Math.max(depth, current.depth) as Depth)
    return (
      <PartRun
        key={current.key}
        guide={guide}
        stats={stats}
        part={current}
        next={nextPart(parts, { ...progress.done, [current.key]: 1 })}
        onPart={onPart}
        onPlay={(san) => play(fenAfterSans(san))}
      />
    )
  }
  return (
    <Home guide={guide} stats={stats} chosen={progress.depth} done={progress.done} stateOf={practice.stateOf} tab={tab} onTab={setTab} onPart={onPart} onExit={onExit} onGuide={onGuide}>
      {progress.depth > 0 && <MasteryCard lines={lines} onLine={openLine} onSurprise={() => onPart(SURPRISE_PART)} />}
      <YourGamesCard games={games} practice={practice} onPractice={(line, from) => onPart(recallPart(line, from))} onGame={onGame} />
    </Home>
  )
}

// ── Portada ────────────────────────────────────────────────────────────────────────────────────────────────────

type Tab = 'if' | 'punish' | 'traps' | 'plan' | 'avoid' | 'model'

function Home({
  guide,
  stats,
  chosen,
  done,
  stateOf,
  tab,
  onTab,
  onPart,
  onExit,
  onGuide,
  children,
}: {
  guide: Guide
  stats: GuideStats
  chosen: Depth | 0
  done: Record<string, number>
  stateOf: (line: GuideLine) => Mastery
  tab: Tab
  onTab: (tab: Tab) => void
  onPart: (part: string) => void
  onExit: () => void
  onGuide: (id: string) => void
  /** Qué dominas y tus partidas. */
  children: ReactNode
}) {
  const depth = (chosen || 1) as Depth
  const parts = guideParts(guide, depth)
  const next = nextPart(parts, done)
  const made = parts.filter((p) => done[p.key]).length
  const fen = useMemo(() => fenAfterSans(guide.start), [guide.start])
  const mistakes = mistakeLines(guide, depth)
  const other = guide.against ?? defenceOf(guide.id)?.id
  const after = guidesAfter(guide.id)
  const up = depth < 3 ? ((depth + 1) as Depth) : null
  const tabs: TabItem<Tab>[] = [
    { id: 'if', label: t('¿Y si juega…?'), icon: 'branches' },
    ...(mistakes.length ? [{ id: 'punish' as const, label: t('Castiga'), icon: 'bolt' as const }] : []),
    ...(guide.traps?.length ? [{ id: 'traps' as const, label: t('Trampas'), icon: 'puzzles' as const }] : []),
    { id: 'plan', label: t('¿Y ahora qué?'), icon: 'target' },
    { id: 'avoid', label: t('Evita esto'), icon: 'close' },
    ...(guide.games ? [{ id: 'model' as const, label: t('Partidas'), icon: 'trophy' as const }] : []),
  ]
  return (
    <div className="space-y-5" data-testid="opening-guide">
      <button className="btn btn-ghost -ml-2 min-h-11 text-gray-400" onClick={onExit}>
        <Icon name="back" size={18} /> {t('Aperturas')}
      </button>
      <HeroCard color={OPENINGS} icon="openings" className="animate-rise">
        <div className="flex items-center gap-4">
          <MiniBoard fen={fen} orientation={guide.color} size={112} className="shadow-lg" />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{guide.name}</h1>
            <p className="mt-1 text-sm font-semibold text-white/80">{guide.color === 'white' ? t('Con blancas') : t('Con negras')}</p>
            {chosen > 0 && (
              <>
                <GlowBar value={made / parts.length} color="#c6f432" label={t('Progreso de la guía')} className="mt-3" />
                <p className="mt-1.5 text-sm font-bold text-white/90" data-testid="guide-progress">
                  {t('{n} de {total}', { n: made, total: parts.length })}
                </p>
              </>
            )}
          </div>
        </div>
        <p className="mt-3 text-[15px] text-white/90">{guide.lead}</p>
        {chosen > 0 && (
          <div className="mt-4" data-testid="guide-next">
            {next ? (
              <GameButton icon="bolt" className="w-full sm:w-auto" onClick={() => onPart(next.key)}>
                {made ? t('Seguir: {name}', { name: partTitle(next) }) : t('Empezar')}
              </GameButton>
            ) : up ? (
              <GameButton icon={LEVELS[up].icon} className="w-full sm:w-auto" onClick={() => void setGuideDepth(guide.id, up)}>
                {t('Subir a «{name}»', { name: LEVELS[up].name })}
              </GameButton>
            ) : (
              <GameButton icon="crown" className="w-full sm:w-auto" onClick={() => onPart(PUNISH)}>
                {t('¡Dominada! Otra ronda de castigos')}
              </GameButton>
            )}
          </div>
        )}
      </HeroCard>

      <section aria-labelledby="depth-title" data-tour="guide-depth">
        <h2 id="depth-title" className="mb-3 text-xl">
          {t('¿Cómo de en serio vas?')}
        </h2>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {DEPTHS.map((d) => {
            const mine = guideParts(guide, d)
            const n = mine.filter((p) => done[p.key]).length
            const on = chosen === d
            const l = LEVELS[d]
            return (
              <button
                key={d}
                aria-pressed={on}
                className="flex min-h-32 flex-col items-center gap-1.5 rounded-[16px] border-2 px-1.5 py-3 text-center transition-transform active:scale-[0.97]"
                style={{ borderColor: on ? l.color : 'var(--color-gray-700)', background: on ? soft(l.color, 16) : 'var(--color-gray-800)' }}
                onClick={() => void setGuideDepth(guide.id, d)}
                data-testid={`depth-${d}`}
              >
                <RichIcon name={l.icon} color={l.color} size={36} />
                <span className="text-[14px] font-extrabold leading-tight sm:text-base">{l.name}</span>
                <span className="hidden text-sm text-gray-400 sm:block">{l.hint}</span>
                <span className="figure mt-auto text-sm text-gray-300">
                  {n}/{mine.length}
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-center text-sm text-gray-400 sm:hidden">{chosen ? LEVELS[depth].hint : t('Puedes subir de nivel cuando quieras: lo hecho se queda.')}</p>
      </section>

      {children}

      {chosen > 0 && (
        <section className="space-y-4">
          <IconTabs items={tabs} active={tab} onPick={onTab} color={OPENINGS} label={t('Partes de la guía')} />
          {tab === 'if' && <Replies guide={guide} stats={stats} depth={depth} stateOf={stateOf} onPart={onPart} />}
          {tab === 'punish' && (
            <div className="space-y-3">
              <div className="card flex flex-wrap items-center gap-4">
                <RichIcon name="bolt" color="var(--color-tactics)" size={52} />
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl leading-tight">{t('Castiga el error')}</h2>
                  <p className="text-sm text-gray-400">{t('El rival se equivoca y tú encuentras cómo aprovecharlo.')}</p>
                </div>
                <button className="btn btn-primary min-h-12 w-full sm:w-auto" onClick={() => onPart(PUNISH)} data-testid="punish-start">
                  <Icon name="swords" size={18} /> {t('Jugar una tanda')}
                </button>
              </div>
              <PartList items={mistakes.map((l) => ({ key: `l:${l.id}`, title: l.name, fen: fenAfterSans(prefix(l.san, l.mistake! + 1)), mark: plyLabel(l.mistake!, sansOf(l.san)[l.mistake!]), state: stateOf(l) }))} guide={guide} done={done} onPart={onPart} />
            </div>
          )}
          {tab === 'traps' && guide.traps && <TrapList guide={guide} stats={stats} done={done} onPart={onPart} />}
          {tab === 'plan' && <PartList items={guide.plans.filter((p) => p.depth <= depth).map((p) => ({ key: `p:${p.id}`, title: p.title, fen: fenAfterSans(p.after) }))} guide={guide} done={done} onPart={onPart} />}
          {tab === 'avoid' && (
            <PartList
              items={guide.avoid.filter((a) => a.depth <= depth).map((a) => ({ key: `a:${a.id}`, title: a.title, fen: fenAfterSans(a.after), mark: localSan(a.bad), bad: true }))}
              guide={guide}
              done={done}
              onPart={onPart}
            />
          )}
          {tab === 'model' && guide.games && (
            <PartList
              items={guide.games.map((g) => ({
                key: gameKey(g),
                title: gameTitle(g),
                fen: fenAfterSans(g.san),
                extra: (
                  <span className="mt-0.5 block text-sm text-gray-400">
                    {g.place}, {g.year}
                  </span>
                ),
              }))}
              guide={guide}
              done={done}
              onPart={onPart}
            />
          )}
        </section>
      )}
      {other && (
        <button className="card flex w-full items-center gap-4 text-left transition-transform active:scale-[0.99]" onClick={() => onGuide(other)} data-testid="guide-other-side">
          <RichIcon name={guide.against ? 'swords' : 'castle'} size={44} />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold leading-tight">{guide.against ? t('¿Y jugarlo tú?') : t('¿Y si te lo juegan a ti?')}</span>
            <span className="mt-0.5 block text-sm text-gray-400">{guide.against ? t('El mismo gambito, desde el otro lado') : t('Aprende a defenderte de este gambito')}</span>
          </span>
          <Icon name="arrow" size={20} />
        </button>
      )}
      {after.length > 0 && (
        <section className="space-y-3" aria-labelledby="after-title" data-testid="guide-after">
          <h2 id="after-title" className="text-xl">
            {after.every((g) => g.gambit) ? t('¿Prefieres un gambito?') : t('También te puede tocar')}
          </h2>
          {after.map((g) => (
            <GuideCard key={g.id} g={g} onOpen={onGuide} />
          ))}
        </section>
      )}
      <HonestCard guide={guide} />
    </div>
  )
}

/** «¿Y si me juega esto?»: las respuestas del rival, por grupos y de la más a la menos vista. */
function Replies({ guide, stats, depth, stateOf, onPart }: { guide: Guide; stats: GuideStats; depth: Depth; stateOf: (line: GuideLine) => Mastery; onPart: (key: string) => void }) {
  const groups = useMemo(
    () =>
      guide.groups
        .map((g) => {
          const lines = guide.lines
            .filter((l) => l.group === g.id && l.depth <= depth)
            .map((l) => ({ l, n: l.from ? (replyShare(stats, l)?.n ?? 0) : Infinity }))
            .sort((a, b) => b.n - a.n)
            .map((x) => x.l)
          const items = lines.map((l) => ({
            key: `l:${l.id}`,
            title: l.name,
            fen: fenAfterSans(l.from ? prefix(l.san, l.from + 1) : l.san),
            mark: l.from ? plyLabel(l.from, sansOf(l.san)[l.from]) : undefined,
            extra: <Share share={replyShare(stats, l)} />,
            state: stateOf(l),
          }))
          return { ...g, lines, items }
        })
        .filter((g) => g.lines.length),
    [guide, stats, depth, stateOf],
  )
  const [open, setOpen] = useState<string | null>(groups[0]?.id ?? null)
  const more = guide.lines.filter((l) => l.depth > depth).length
  return (
    <div className="space-y-3">
      <h2 className="text-xl">{t('¿Y si me juega esto?')}</h2>
      {groups.map((g) => {
        const on = open === g.id
        return (
          <div key={g.id} className="card p-0 sm:p-0">
            <button className="flex min-h-14 w-full items-center gap-3 p-4 text-left" aria-expanded={on} onClick={() => setOpen(on ? null : g.id)} data-testid={`group-${g.id}`}>
              <span className="min-w-0 flex-1 font-display text-lg font-bold leading-tight">{g.name}</span>
              <span className="figure text-sm text-gray-400">
                {g.lines.filter((l) => stateOf(l) !== 'new').length}/{g.lines.length}
              </span>
              <span className={`text-gray-400 transition-transform ${on ? 'rotate-90' : ''}`}>
                <Icon name="arrow" size={18} />
              </span>
            </button>
            {on && (
              <div className="border-t border-gray-700 p-3">
                <PartList
                  items={g.items}
                  guide={guide}
                  onPart={onPart}
                />
              </div>
            )}
          </div>
        )
      })}
      {more > 0 && <p className="text-center text-sm text-gray-400">{more === 1 ? t('1 respuesta más al subir de nivel') : t('{n} respuestas más al subir de nivel', { n: more })}</p>}
    </div>
  )
}

// ── Una parte ──────────────────────────────────────────────────────────────────────────────────────────────────

function PartRun({
  guide,
  stats,
  part,
  next,
  onPart,
  onPlay,
}: {
  guide: Guide
  stats: GuideStats
  part: GuidePart
  next?: GuidePart
  onPart: (part?: string) => void
  /** Seguir contra el entrenador tras estas jugadas. */
  onPlay: (san: string) => void
}) {
  const [phase, setPhase] = useState<'learn' | 'ready' | 'recall' | 'done'>('learn')
  const [score, setScore] = useState<{ ok: number; total: number } | null>(null)
  const exit = () => onPart()
  const finish = (saved?: Promise<void>) => {
    setPhase('done')
    juice('level')
    // Una línea solo cuenta como hecha cuando ya está en el repertorio.
    void Promise.resolve(saved)
      .then(() => markGuidePart(guide.id, part.key))
      .catch((e) => console.error('[jaque] Guía:', e))
  }

  if (part.kind === 'line' && phase !== 'done') {
    const { line } = part
    const share = replyShare(stats, line)
    if (phase === 'ready')
      return (
        <EndFrame title={line.name} san={line.san} guide={guide} onExit={exit}>
          <CoachSays mood="anima" tone="brand" title={t('Ahora tú, sin ayuda')} size={44}>
            <p>{t('La misma línea, de memoria. Así se queda.')}</p>
          </CoachSays>
          <GameButton icon="brain" onClick={() => setPhase('recall')}>
            {t('¡Vamos!')}
          </GameButton>
        </EndFrame>
      )
    return (
      <LineRun
        key={phase}
        guide={guide}
        line={line}
        mode={phase}
        start={line.from}
        title={line.name}
        chip={
          share && share.pct >= 1 ? (
            <p className="text-sm text-gray-400">
              {t('La juegan {n} de cada 100 rivales', { n: share.pct })}
              {share.of < FEW_GAMES && ` · ${t('pocos datos')}`}
            </p>
          ) : share ? (
            <p className="text-sm text-gray-400">{t('Muy rara, pero puede pasar')}</p>
          ) : null
        }
        onExit={exit}
        onDone={(errors) => {
          if (phase === 'learn') return setPhase('ready')
          const total = sansOf(line.san).filter((_, i) => i >= line.from && (i % 2 === 0) === (guide.color === 'white')).length
          setScore({ ok: total - errors.size, total })
          const saved = learnGuideLine(guide, line, errors)
          // Repetir la misma línea el mismo día no vuelve a dar XP.
          void award('opening', openingXp(total - errors.size), repLine(guide, line).id, { oncePerDay: true })
          finish(saved)
        }}
      />
    )
  }
  if (part.kind === 'plan' && phase !== 'done') return <PlanRun guide={guide} plan={part.plan} onExit={exit} onDone={finish} />
  if (part.kind === 'avoid' && phase !== 'done') return <AvoidRun guide={guide} avoid={part.avoid} onExit={exit} onDone={finish} />

  const san = part.kind === 'line' ? part.line.san : part.kind === 'plan' ? part.plan.after : `${part.avoid.after} ${part.avoid.good}`
  return (
    <EndFrame title={partTitle(part)} san={san} guide={guide} onExit={exit}>
      <CoachSays mood="celebra" tone="ok" title={t('¡Hecho!')} size={44}>
        {score && (
          <p className="figure text-2xl text-ok">
            {score.ok}/{score.total}
          </p>
        )}
        {part.kind === 'line' && <p>{t('Ya está en tu repertorio: te la preguntaré antes de que se te olvide.')}</p>}
        {part.kind === 'plan' && <p>{part.plan.end}</p>}
        {part.kind === 'avoid' && <p>{part.avoid.why}</p>}
      </CoachSays>
      <div data-testid="part-done">
        {part.kind === 'plan' ? (
          <GameButton icon="swords" className="w-full" onClick={() => onPlay(san)}>
            {t('Juégalo contra el entrenador')}
          </GameButton>
        ) : next ? (
          <GameButton icon="bolt" className="w-full" onClick={() => onPart(next.key)}>
            {t('Siguiente: {name}', { name: partTitle(next) })}
          </GameButton>
        ) : (
          <GameButton icon="crown" className="w-full" onClick={exit}>
            {t('¡Nivel completo!')}
          </GameButton>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {part.kind === 'line' && (
          <button className="btn" onClick={() => onPlay(san)}>
            <Icon name="swords" size={18} /> {t('Seguir jugando')}
          </button>
        )}
        {part.kind === 'plan' && next && (
          <button className="btn" onClick={() => onPart(next.key)}>
            <Icon name="arrow" size={18} /> {t('Siguiente: {name}', { name: partTitle(next) })}
          </button>
        )}
        <button className="btn" onClick={() => (setScore(null), setPhase('learn'))}>
          <Icon name="refresh" size={18} /> {t('Repetir')}
        </button>
      </div>
    </EndFrame>
  )
}

// ── «Castiga el error» ─────────────────────────────────────────────────────────────────────────────────────────

/** Tanda de errores del rival: los no vistos primero, sin repetir orden. */
function pickMistakes(guide: Guide, depth: Depth, done: Record<string, number>): GuideLine[] {
  return mistakeLines(guide, depth)
    .map((l) => ({ l, k: (done[`l:${l.id}`] ? 1 : 0) + Math.random() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, PUNISH_MAX)
    .map((x) => x.l)
}

function PunishRun({ guide, depth, done, onExit }: { guide: Guide; depth: Depth; done: Record<string, number>; onExit: () => void }) {
  const [round, setRound] = useState(() => ({ lines: pickMistakes(guide, depth, done), id: newSessionId() }))
  const [i, setI] = useState(0)
  const [s, setS] = useState({ ok: 0, combo: 0, best: 0, xp: 0 })
  const [result, setResult] = useState<SessionResult | null>(null)
  if (result)
    return (
      <SessionEnd
        result={result}
        primary={{ label: t('Volver a la guía'), onClick: onExit }}
        actions={[
          {
            label: t('Otra tanda'),
            testId: 'punish-again',
            onClick: () => {
              setRound({ lines: pickMistakes(guide, depth, done), id: newSessionId() })
              setS({ ok: 0, combo: 0, best: 0, xp: 0 })
              setI(0)
              setResult(null)
            },
          },
        ]}
      />
    )
  const line = round.lines[i]
  return (
    <LineRun
      key={`${round.id}:${i}`}
      guide={guide}
      line={line}
      mode="recall"
      start={line.mistake!}
      title={t('Castiga el error')}
      chip={
        <div className="flex min-h-7 items-center gap-2 text-sm text-gray-400">
          {t('{n} de {total}', { n: i + 1, total: round.lines.length })} <ComboBadge combo={s.combo} />
        </div>
      }
      onExit={onExit}
      onDone={async (errors) => {
        const clean = errors.size === 0
        const combo = nextCombo(s.combo, clean)
        if (combo >= 2) juice('combo', { combo })
        const { amount } = clean ? await award('opening', openingXp(1), `punish:${guide.id}/${line.id}`, { oncePerDay: true }) : { amount: 0 }
        const now = { ok: s.ok + (clean ? 1 : 0), combo, best: Math.max(s.best, combo), xp: s.xp + amount }
        setS(now)
        if (i + 1 < round.lines.length) setI(i + 1)
        else setResult({ kind: 'practice', total: round.lines.length, firstTry: now.ok, bestCombo: now.best, xp: now.xp, id: round.id })
      }}
    />
  )
}
