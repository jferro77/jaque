import { useEffect, useRef, useState } from 'react'
import { db, getProfile, getSetting, setSetting } from '../../lib/db'
import { LESSONS, loadLesson } from '../../content/lessons'
import type { PlayStep } from '../../content/schema'
import { LEVELS } from '../../lib/levels'
import { parseLessonCardId } from '../../lib/srs'
import { puzzleStart, selectPuzzle, type Puzzle } from '../../lib/puzzles'
import { BOSS_PUZZLES, bossFinal, bossRating, bossStars, bossThemes, buildUnits, EMPTY_PATH, PATH_XP, type PathSave, type Unit } from '../../lib/lessonPath'
import { bandsByDistance, loadBand, PUZZLES_LOAD_ERROR } from '../puzzles/data'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import Play from './steps/PlayStep'
import Notice from '../../ui/Notice'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'
import { CoachSays } from '../../ui/kit'
import { ComboBadge, GameButton, StarBadge } from '../../ui/game'
import { confetti, flyXp, juice } from '../../ui/juice'
import { award } from '../gamification/store'
import { unitName } from './pathData'
import { t } from '../../i18n'

/** Ronda final: una práctica jugable (con su lección) o un puzzle más difícil. */
type Final = { kind: 'practice'; step: PlayStep; title: string } | { kind: 'puzzle'; puzzle: Puzzle }

interface Plan {
  unit: Unit
  puzzles: Puzzle[]
  final: Final
}

function findUnit(unitId: string): { unit: Unit; units: Unit[] } | null {
  const level = Number(unitId.split('-')[0])
  const units = buildUnits(LESSONS, level)
  const unit = units.find((u) => u.id === unitId)
  return unit ? { unit, units } : null
}

/** Puzzle no visto del tema (o de cualquiera si no hay) cerca del rating, corto y claro. */
async function pickPuzzle(rating: number, theme: string | undefined, used: Set<string>): Promise<Puzzle | undefined> {
  for (const th of theme ? [theme, undefined] : [undefined])
    for (const b of (await bandsByDistance(rating)).slice(0, 4)) {
      const pool = (await loadBand(b.file)).filter((p) => p.moves.length <= 8)
      const p = selectPuzzle(pool, { rating, theme: th, exclude: used, window: 150 })
      if (p) {
        used.add(p.id)
        return p
      }
    }
  return undefined
}

async function preparePlan(unit: Unit, units: Unit[]): Promise<Plan> {
  const level = LEVELS.find((l) => l.id === unit.level) ?? LEVELS[0]
  const [profile, lessons] = await Promise.all([getProfile(), db.lessons.toArray()])
  const target = bossRating(profile.puzzle.rating, level)
  const used = new Set<string>()
  const puzzles: Puzzle[] = []
  for (const theme of bossThemes(unit)) {
    const p = await pickPuzzle(target, theme, used)
    if (p) puzzles.push(p)
  }
  if (!puzzles.length) throw new Error('sin puzzles')
  const done = new Set(lessons.filter((l) => l.completedAt).map((l) => l.lessonId))
  const practice = bossFinal(unit, units, done)
  const ref = practice ? parseLessonCardId(practice) : null
  if (ref) {
    const lesson = await loadLesson(ref.lessonId)
    const step = lesson?.steps[ref.step]
    if (lesson && step?.type === 'play') return { unit, puzzles, final: { kind: 'practice', step, title: lesson.title } }
  }
  const hard = await pickPuzzle(target + 150, unit.themes[0], used)
  return { unit, puzzles, final: hard ? { kind: 'puzzle', puzzle: hard } : { kind: 'puzzle', puzzle: puzzles.pop()! } }
}

/**
 * Jefe de unidad (Diversión F4): la prueba de la unidad. Puzzles de sus temas y una ronda final (su práctica jugable o
 * un puzzle más difícil). Sin vidas ni coste: si no sale, se repite. Superarlo da estrellas y XP la primera vez.
 */
export default function UnitBoss({ unitId, onExit }: { unitId: string; onExit: () => void }) {
  const found = findUnit(unitId)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [started, setStarted] = useState(false)
  /** Resultado de cada ronda (puzzles y final), en orden. */
  const [results, setResults] = useState<boolean[]>([])
  const [answered, setAnswered] = useState<{ solved: boolean; correct?: string } | null>(null)
  const [finalDone, setFinalDone] = useState(false)

  useEffect(() => {
    const f = findUnit(unitId)
    if (!f) return
    let alive = true
    preparePlan(f.unit, f.units).then(
      (p) => alive && setPlan(p),
      (e) => {
        console.error('[jaque] Jefe:', e)
        if (alive) setError(true)
      },
    )
    return () => {
      alive = false
    }
  }, [unitId, attempt])

  if (!found)
    return (
      <Notice title={t('Unidad no encontrada')} icon="lessons" actions={[{ label: t('Volver'), primary: true, onClick: onExit }]}>
        {t('Puede que el enlace sea antiguo o esté mal escrito.')}
      </Notice>
    )
  const name = unitName(found.unit.pillar, found.unit.part, found.unit.parts)
  if (error)
    return (
      <Notice
        title={PUZZLES_LOAD_ERROR}
        actions={[
          { label: t('Reintentar'), primary: true, onClick: () => (setError(false), setAttempt((a) => a + 1)) },
          { label: t('Volver'), onClick: onExit },
        ]}
      >
        {t('Comprueba la conexión e inténtalo de nuevo.')}
      </Notice>
    )

  const restart = () => {
    setPlan(null)
    setResults([])
    setAnswered(null)
    setFinalDone(false)
    setStarted(true)
    setAttempt((a) => a + 1)
  }

  const total = plan ? plan.puzzles.length + 1 : BOSS_PUZZLES + 1
  const round = results.length
  const header = (
    <div className="flex items-start gap-3">
      <button className="btn btn-ghost -ml-2 px-2" onClick={onExit} aria-label={t('Volver al camino')}>
        <Icon name="back" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-gray-400">
          {t('Jefe de la unidad')} · {t('Unidad {n}', { n: found.unit.n })}
        </p>
        <h1 className="text-2xl">{name}</h1>
      </div>
      {started && round < total && <ComboBadge combo={answered ? (answered.solved ? streak(results) + 1 : 0) : streak(results)} />}
    </div>
  )

  if (!started)
    return (
      <div className="mx-auto max-w-md space-y-5">
        {header}
        <div className="card animate-pop space-y-5 p-5 text-center" data-testid="boss-intro">
          <div className="mx-auto w-fit">
            <RichIcon name="castle" color="var(--color-tactics)" size={96} />
          </div>
          <CoachSays mood="anima" size={52} title={t('¡El jefe de la unidad!')}>
            <p>{t('Demuestra lo aprendido. Si no sale, se repite: no hay vidas.')}</p>
          </CoachSays>
          <div className="flex flex-wrap justify-center gap-2 whitespace-nowrap text-sm font-semibold">
            <span className="flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5">
              <RichIcon name="puzzle" color="var(--color-tactics)" size={18} /> {t('{n} puzzles', { n: plan?.puzzles.length ?? BOSS_PUZZLES })}
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5">
              <RichIcon name={plan?.final.kind === 'practice' ? 'knight' : 'target'} color="var(--color-endgames)" size={18} />
              {plan?.final.kind === 'practice' ? t('1 práctica') : t('1 final')}
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5">
              <RichIcon name="bolt" color="var(--color-gold)" size={18} /> +{PATH_XP.boss} XP
            </span>
          </div>
          <GameButton icon="castle" disabled={!plan} onClick={() => setStarted(true)} className="w-full">
            {plan ? t('¡A por él!') : t('Preparando…')}
          </GameButton>
        </div>
      </div>
    )

  if (!plan) return <p className="text-gray-400">{t('Preparando…')}</p>

  if (round >= total) return <BossEnd unit={plan.unit} name={name} results={results} onRetry={restart} onExit={onExit} />

  const pips = (
    <div className="flex gap-1" role="progressbar" aria-label={t('Progreso del jefe')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={round}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-2.5 flex-1 rounded-full ${i < round ? (results[i] ? 'bg-ok' : 'bg-coral') : i === round ? 'bg-brand' : 'bg-gray-700'}`} />
      ))}
    </div>
  )

  const isFinal = round === plan.puzzles.length
  const puzzle = isFinal ? (plan.final.kind === 'puzzle' ? plan.final.puzzle : null) : plan.puzzles[round]
  const advance = (ok: boolean) => {
    setResults((r) => [...r, ok])
    setAnswered(null)
    setFinalDone(false)
  }

  if (isFinal && plan.final.kind === 'practice')
    return (
      <div className="space-y-4">
        {header}
        {pips}
        <p className="font-display text-xl font-bold" data-testid="boss-final">
          {t('Ronda final: {title}', { title: plan.final.title })}
        </p>
        <Play
          step={plan.final.step}
          allowSkip={false}
          onDone={() => setFinalDone(true)}
          onResult={(first) => {
            juice(first ? 'correct' : 'tap')
            setAnswered({ solved: first })
          }}
          footer={
            <div className="flex flex-col gap-2 pt-1">
              {finalDone ? (
                <GameButton icon="trophy" onClick={() => advance(answered?.solved ?? false)} className="w-full">
                  {t('Ver resultado')}
                </GameButton>
              ) : (
                <button className="btn btn-ghost" onClick={() => advance(false)}>
                  {t('Rendirse')}
                </button>
              )}
            </div>
          }
        />
      </div>
    )

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,min(520px,calc(100dvh-130px)))_1fr]">
      <div className="space-y-3 md:order-2">
        {header}
        {pips}
        <p className="font-display text-xl font-bold">
          {isFinal ? t('Ronda final: puzzle difícil') : t('Puzzle {n} de {total}', { n: round + 1, total: plan.puzzles.length })}
        </p>
        {answered ? (
          <CoachSays mood={answered.solved ? 'acierto' : 'corrige'} tone={answered.solved ? 'ok' : 'bad'} size={48}>
            <p className="font-semibold">{answered.solved ? t('¡Correcto!') : t('No es la jugada. Era {move}.', { move: answered.correct ?? '' })}</p>
          </CoachSays>
        ) : (
          puzzle && (
            <p className="text-gray-300">
              {puzzleStart(puzzle).userColor === 'white' ? t('Juegan las blancas. Encuentra la mejor jugada.') : t('Juegan las negras. Encuentra la mejor jugada.')}
            </p>
          )
        )}
        {answered && (
          <GameButton onClick={() => advance(answered.solved)} className="w-full">
            {t('Continuar')}
          </GameButton>
        )}
      </div>
      {puzzle && (
        <div className="md:order-1">
          <PuzzleSolver
            revealOnFail
            key={puzzle.id}
            puzzle={puzzle}
            onDone={(solved, correct) => {
              const combo = streak(results) + 1
              juice(solved ? (combo >= 2 ? 'combo' : 'correct') : 'wrong', { combo })
              setAnswered({ solved, correct })
            }}
          />
        </div>
      )}
    </div>
  )
}

/** Aciertos seguidos al final de la lista (para el combo). */
function streak(results: boolean[]) {
  let n = 0
  for (let i = results.length - 1; i >= 0 && results[i]; i--) n++
  return n
}

function BossEnd({ unit, name, results, onRetry, onExit }: { unit: Unit; name: string; results: boolean[]; onRetry: () => void; onExit: () => void }) {
  const points = results.filter(Boolean).length
  const stars = bossStars(points, results.length)
  const [first, setFirst] = useState(false)
  const saved = useRef(false)
  const xpRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (saved.current) return
    saved.current = true
    window.scrollTo(0, 0)
    if (!stars) {
      juice('wrong')
      return
    }
    void (async () => {
      const cur = { ...EMPTY_PATH, ...(await getSetting<PathSave>('path', EMPTY_PATH)) }
      const before = cur.bosses[unit.id] ?? 0
      if (stars > before) await setSetting('path', { ...cur, bosses: { ...cur.bosses, [unit.id]: stars } })
      juice('level')
      void confetti('big')
      if (before === 0) {
        setFirst(true)
        void award('boss', PATH_XP.boss, `boss:${unit.id}`)
        window.setTimeout(() => flyXp(xpRef.current, PATH_XP.boss), 400)
      }
    })()
  }, [stars, unit.id])
  return (
    <div className="mx-auto max-w-md">
      <div className="card animate-pop space-y-5 p-5 text-center" data-testid="boss-end" data-stars={stars}>
        <div className="mx-auto w-fit pt-2">
          {stars ? <StarBadge stars={stars} size={48} /> : <RichIcon name="castle" color="var(--color-gray-500)" size={80} />}
        </div>
        <div>
          <p className="font-display text-3xl font-extrabold">{stars ? t('¡Jefe derrotado!') : t('¡Casi!')}</p>
          <p className="mt-1 text-gray-300">
            {name} · {t('{ok} de {total}', { ok: points, total: results.length })}
          </p>
          {first && (
            <p ref={xpRef} className="figure mt-2 inline-flex items-center gap-1 rounded-full bg-gray-900 px-3 py-1 font-bold">
              <RichIcon name="bolt" color="var(--color-gold)" size={18} /> +{PATH_XP.boss} XP
            </p>
          )}
        </div>
        <CoachSays mood={stars ? 'celebra' : 'anima'} size={48}>
          <p>{stars ? (stars < 3 ? t('Unidad superada. Puedes volver a por las 3 estrellas.') : t('¡Perfecto! Unidad dominada.')) : t('Necesitas la mitad. Repasa y vuelve: no cuesta nada.')}</p>
        </CoachSays>
        <div className="flex flex-col gap-2">
          <GameButton icon={stars ? 'map' : 'repeat'} onClick={stars ? onExit : onRetry} className="w-full">
            {stars ? t('Volver al camino') : t('Otra vez')}
          </GameButton>
          <button className="btn btn-ghost" onClick={stars ? onRetry : onExit}>
            {stars ? t('Otra vez') : t('Volver al camino')}
          </button>
        </div>
      </div>
    </div>
  )
}
