import { useCallback, useEffect, useRef, useState } from 'react'
import {
  attackTask,
  knightMoves,
  knightTask,
  MEDAL_AT,
  medalFor,
  missRate,
  nextMedal,
  randomSquare,
  reviewWeights,
  SQUARES,
  squareColor,
  VISION_GAMES,
  VISION_MS,
  visionXp,
  weakSquares,
  type MedalTier,
  type SquareStat,
  type VisionGame,
} from '../../lib/vision'
import Icon, { type IconName } from '../../ui/Icon'
import Coach from '../../ui/Coach'
import { CoachSays, GlyphTile, HeroCard } from '../../ui/kit'
import { pillarSoft as soft } from '../lessons/look'
import { MEDAL_METAL } from '../gamification/medalLook'
import { award } from '../gamification/store'
import GridBoard, { PieceImg, type Mark } from './GridBoard'
import { loadSquareStats, loadVisionBest, recordSquare, saveVisionScore, type VisionBest } from './store'
import { t } from '../../i18n'

const CALC = 'var(--color-calc)'
const LOOK: Record<VisionGame, { icon: IconName; name: string }> = {
  find: { icon: 'target', name: t('Encuentra la casilla') },
  color: { icon: 'contrast', name: t('¿De qué color es?') },
  knight: { icon: 'knight', name: t('Ruta del caballo') },
  attacks: { icon: 'swords', name: t('¿Qué ataca?') },
}
const ATTACK_ASK: Record<string, string> = { n: t('¿Qué ataca el caballo?'), b: t('¿Qué ataca el alfil?'), r: t('¿Qué ataca la torre?'), q: t('¿Qué ataca la dama?'), k: t('¿Qué ataca el rey?') }

/** Medalla de visión: bronce, plata u oro (0 = hueco). */
export function VisionMedal({ tier, size = 28 }: { tier: MedalTier; size?: number }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full ${tier ? `bg-gradient-to-br ${MEDAL_METAL[tier - 1]} text-[#14121f] shadow-[inset_0_-2px_0_rgb(0_0_0/0.2)]` : 'border-2 border-dashed border-gray-600 text-gray-600'}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Icon name="eye" size={Math.round(size * 0.5)} />
    </span>
  )
}

const MEDAL_NAME = ['', t('Bronce'), t('Plata'), t('Oro')]

type Phase = { kind: 'menu' } | { kind: 'play'; game: VisionGame; review: boolean } | { kind: 'end'; game: VisionGame; review: boolean; score: number; prev: number; xp: number }

/** Visión del tablero (NEW-004): cuatro minijuegos de 60 s, récords con medallas y repaso de las casillas que fallas. */
export default function VisionPage() {
  const [phase, setPhase] = useState<Phase>({ kind: 'menu' })
  const [best, setBest] = useState<VisionBest | null>(null)
  const [stats, setStats] = useState<SquareStat[]>([])
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const reload = useCallback(() => {
    loadVisionBest().then(setBest, () => {})
    loadSquareStats().then(setStats, () => {})
  }, [])
  useEffect(reload, [reload])

  const finish = async (game: VisionGame, review: boolean, score: number) => {
    const prev = review ? (best?.[game] ?? 0) : await saveVisionScore(game, score)
    const xp = visionXp(score)
    setPhase({ kind: 'end', game, review, score, prev, xp })
    void award('vision', xp, review ? 'review' : game)
    reload()
  }

  if (phase.kind === 'play')
    return (
      <VisionGameView
        key={`${phase.game}:${phase.review}`}
        game={phase.game}
        weights={phase.review ? reviewWeights(stats) : undefined}
        orientation={orientation}
        onEnd={(score) => void finish(phase.game, phase.review, score)}
        onQuit={() => setPhase({ kind: 'menu' })}
      />
    )

  if (phase.kind === 'end') {
    const tier = medalFor(phase.game, phase.score)
    const record = !phase.review && phase.score > phase.prev
    const next = nextMedal(phase.game, Math.max(phase.score, phase.prev))
    return (
      <div className="mx-auto max-w-md space-y-4">
        <HeroCard color={CALC} icon={LOOK[phase.game].icon}>
          <p className="eyebrow !text-white/75">{phase.review ? t('Repaso de casillas') : LOOK[phase.game].name}</p>
          <div className="flex items-center justify-between gap-3">
            <p className="figure animate-pop text-7xl leading-none text-[#c6f432]">{phase.score}</p>
            {!phase.review && (
              <span className="flex flex-col items-center gap-1">
                <VisionMedal tier={tier} size={64} />
                <span className="text-sm font-bold text-white/80">{MEDAL_NAME[tier]}</span>
              </span>
            )}
          </div>
        </HeroCard>
        <CoachSays
          mood={record ? 'celebra' : 'anima'}
          tone={record ? 'ok' : 'brand'}
          title={
            record ? (
              <span className="flex items-center gap-2">
                <Icon name="trophy" size={22} className="text-flame" />
                {t('¡Nuevo récord! (antes {n})', { n: phase.prev })}
              </span>
            ) : phase.review ? (
              t('Casillas repasadas')
            ) : (
              t('Récord: {n}', { n: phase.prev })
            )
          }
        >
          <p className="figure text-xl text-brand">+{phase.xp} XP</p>
          {next && !phase.review && <p>{t('{medal} con {n} puntos', { medal: MEDAL_NAME[next.tier], n: MEDAL_AT[phase.game][next.tier - 1] })}</p>}
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => setPhase({ kind: 'play', game: phase.game, review: phase.review })}>
              <Icon name="refresh" size={18} />
              {t('Otra vez')}
            </button>
            <button className="btn" onClick={() => setPhase({ kind: 'menu' })}>
              {t('Elegir juego')}
            </button>
          </div>
        </CoachSays>
      </div>
    )
  }

  const weak = weakSquares(stats)
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Coach mood="piensa" size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="page-title">{t('Visión del tablero')}</h1>
          <p className="text-sm font-semibold text-gray-400">{t('60 segundos. Sin pensar: ver.')}</p>
        </div>
        <button
          className="btn !px-3"
          onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
          aria-label={orientation === 'white' ? t('Tablero desde las blancas') : t('Tablero desde las negras')}
          title={orientation === 'white' ? t('Tablero desde las blancas') : t('Tablero desde las negras')}
        >
          <PieceImg piece={orientation === 'white' ? 'wK' : 'bK'} size={26} />
          <Icon name="refresh" size={16} />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {VISION_GAMES.map((g, i) => {
          const b = best?.[g] ?? 0
          const tier = medalFor(g, b)
          return (
            <button
              key={g}
              className="flex animate-rise flex-col items-center gap-2 rounded-[var(--radius-card)] border-2 border-gray-700 bg-gray-800 p-4 text-center shadow-[var(--shadow-card)] transition-transform active:scale-[0.98]"
              style={{ animationDelay: `${i * 60}ms` }}
              onClick={() => setPhase({ kind: 'play', game: g, review: false })}
            >
              <GlyphTile icon={LOOK[g].icon} color={CALC} size={56} />
              <span className="font-display text-[15px] font-bold leading-tight sm:text-lg">{LOOK[g].name}</span>
              <span className="flex items-center gap-1" aria-label={t('Récord: {n}', { n: b })}>
                {([1, 2, 3] as const).map((m) => (
                  <VisionMedal key={m} tier={tier >= m ? m : 0} size={22} />
                ))}
                <span className="figure ml-1 text-xl leading-none">{b}</span>
              </span>
            </button>
          )
        })}
      </div>
      {weak.length > 0 && (
        <div className="flex animate-rise items-center gap-4 rounded-[var(--radius-card)] border-2 p-4" style={{ borderColor: soft(CALC, 40), background: soft(CALC, 10) }}>
          <div className="w-28 shrink-0 sm:w-32">
            <Heatmap stats={stats} orientation={orientation} />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <p className="font-display text-lg font-bold">{t('Tus casillas difíciles')}</p>
            <p className="flex flex-wrap gap-1">
              {weak.slice(0, 6).map((s) => (
                <span key={s.square} className="figure rounded-full bg-coral-soft px-2 py-0.5 text-sm text-coral">
                  {s.square}
                </span>
              ))}
            </p>
            <button className="btn btn-primary" onClick={() => setPhase({ kind: 'play', game: 'find', review: true })}>
              <Icon name="target" size={18} />
              {t('Repasarlas')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Mapa de calor de fallos por casilla. */
function Heatmap({ stats, orientation }: { stats: SquareStat[]; orientation: 'white' | 'black' }) {
  const by = new Map(stats.map((s) => [s.square, s]))
  const order = orientation === 'white' ? [...SQUARES].sort((a, b) => Number(b[1]) - Number(a[1]) || a.localeCompare(b)) : [...SQUARES].sort((a, b) => Number(a[1]) - Number(b[1]) || b.localeCompare(a))
  return (
    <div className="grid aspect-square grid-cols-8 overflow-hidden rounded-md" aria-hidden="true">
      {order.map((sq) => {
        const s = by.get(sq)
        const r = s && s.misses ? missRate(s) : 0
        return (
          <span
            key={sq}
            style={{
              background: r ? `color-mix(in srgb, #ff4d94 ${Math.round(25 + r * 75)}%, ${squareColor(sq) === 'light' ? 'var(--board-light)' : 'var(--board-dark)'})` : squareColor(sq) === 'light' ? 'var(--board-light)' : 'var(--board-dark)',
            }}
          />
        )
      })}
    </div>
  )
}

/** Una partida de 60 s. */
function VisionGameView({
  game,
  weights,
  orientation,
  onEnd,
  onQuit,
}: {
  game: VisionGame
  weights?: Map<string, number>
  orientation: 'white' | 'black'
  onEnd: (score: number) => void
  onQuit: () => void
}) {
  const [startedAt] = useState(() => Date.now())
  const [now, setNow] = useState(startedAt)
  const [score, setScore] = useState(0)
  const [marks, setMarks] = useState<Partial<Record<string, Mark>>>({})
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null)
  const asked = useRef(0)
  const ended = useRef(false)
  const scoreRef = useRef(0)
  // Tareas
  const [target, setTarget] = useState(() => randomSquare(Math.random, weights))
  const [knight, setKnight] = useState(() => {
    const k = knightTask(Math.random)
    return { ...k, path: [k.from] }
  })
  const [attack, setAttack] = useState(() => ({ ...attackTask(Math.random), found: new Set<string>() }))

  useEffect(() => {
    asked.current = Date.now()
    const id = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(id)
  }, [])
  const left = Math.max(0, VISION_MS - (now - startedAt))
  useEffect(() => {
    if (left > 0 || ended.current) return
    ended.current = true
    onEnd(scoreRef.current)
  }, [left, onEnd])

  const bump = (d: number) => {
    scoreRef.current = Math.max(0, scoreRef.current + d)
    setScore(scoreRef.current)
  }
  const pulse = (kind: 'ok' | 'bad', m: Partial<Record<string, Mark>>) => {
    setFlash(kind)
    setMarks(m)
    window.setTimeout(() => setFlash((f) => (f === kind ? null : f)), 250)
  }
  const nextTarget = (prev: string) => {
    setTarget(randomSquare(Math.random, weights, prev))
    asked.current = Date.now()
  }

  const answerSquare = (ok: boolean, shown: Partial<Record<string, Mark>>) => {
    void recordSquare(target, ok, Date.now() - asked.current).catch(() => {})
    if (ok) bump(1)
    else if (game === 'color') bump(-1)
    pulse(ok ? 'ok' : 'bad', shown)
    nextTarget(target)
  }

  const onTap = (sq: string) => {
    if (ended.current) return
    if (game === 'find') {
      answerSquare(sq === target, sq === target ? { [sq]: 'ok' } : { [sq]: 'bad', [target]: 'hint' })
    } else if (game === 'knight') {
      const cur = knight.path[knight.path.length - 1]
      if (!knightMoves(cur).includes(sq)) return pulse('bad', { [sq]: 'bad' })
      const path = [...knight.path, sq]
      const jumps = path.length - 1
      if (sq === knight.to && jumps === knight.jumps) {
        bump(1)
        pulse('ok', { [sq]: 'ok' })
        const k = knightTask(Math.random)
        setKnight({ ...k, path: [k.from] })
      } else if (jumps >= knight.jumps) {
        pulse('bad', { [sq]: 'bad', [knight.to]: 'hint' })
        const k = knightTask(Math.random)
        setKnight({ ...k, path: [k.from] })
      } else {
        setKnight({ ...knight, path })
        setMarks({})
      }
    } else if (game === 'attacks') {
      if (attack.found.has(sq) || sq === attack.square) return
      if (!attack.targets.includes(sq)) {
        bump(-1)
        return pulse('bad', { [sq]: 'bad' })
      }
      bump(1)
      const found = new Set(attack.found).add(sq)
      if (found.size === attack.targets.length) {
        pulse('ok', {})
        setAttack({ ...attackTask(Math.random), found: new Set() })
      } else setAttack({ ...attack, found })
    }
  }

  // Lo que se pinta en el tablero
  let pieces: Map<string, string> | undefined
  let boardMarks: Partial<Record<string, Mark>> = { ...marks }
  let labels: Partial<Record<string, string>> | undefined
  let coords = false
  if (game === 'knight') {
    const cur = knight.path[knight.path.length - 1]
    pieces = new Map([[cur, orientation === 'white' ? 'wN' : 'bN']])
    boardMarks = { ...Object.fromEntries(knight.path.slice(0, -1).map((s) => [s, 'path' as Mark])), [knight.to]: 'target', ...marks }
    labels = Object.fromEntries(knight.path.slice(1, -1).map((s, i) => [s, String(i + 1)]))
    coords = true
  } else if (game === 'attacks') {
    pieces = new Map([[attack.square, `${orientation === 'white' ? 'w' : 'b'}${attack.piece.toUpperCase()}`]])
    boardMarks = { ...Object.fromEntries([...attack.found].map((s) => [s, 'ok' as Mark])), ...marks }
    coords = true
  }

  const jumpsLeft = knight.jumps - (knight.path.length - 1)
  return (
    <div className="mx-auto grid max-w-5xl gap-4 xl:grid-cols-[minmax(0,520px)_1fr] xl:items-start">
      <div className="mx-auto w-full max-w-[520px] space-y-3 xl:order-2 xl:max-w-none">
        <div className="flex items-center gap-3">
          <GlyphTile icon={LOOK[game].icon} color={CALC} size={44} />
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-gray-700" role="progressbar" aria-label={t('Tiempo')} aria-valuemin={0} aria-valuemax={60} aria-valuenow={Math.ceil(left / 1000)}>
            <div className={`h-full rounded-full transition-[width] duration-100 ${left < 10_000 ? 'bg-coral' : 'bg-brand'}`} style={{ width: `${(left / VISION_MS) * 100}%` }} />
          </div>
          <span className="figure w-10 text-right text-2xl tabular-nums">{Math.ceil(left / 1000)}</span>
          <button className="btn !min-h-10 !px-2.5" onClick={onQuit} aria-label={t('Salir')} title={t('Salir')}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className={`flex items-center justify-between gap-3 rounded-[var(--radius-card)] border-2 bg-gray-800 px-4 py-3 transition-colors ${flash === 'ok' ? 'border-ok' : flash === 'bad' ? 'border-coral' : 'border-gray-700'}`}>
          <div className="min-w-0" aria-live="polite">
            {(game === 'find' || game === 'color') && <p className="figure text-6xl leading-none" key={target}>{target}</p>}
            {game === 'knight' && (
              <div>
                <p className="figure whitespace-nowrap text-3xl leading-none">
                  {knight.from} <span className="text-gray-400">→</span> {knight.to}
                </p>
                <p className="mt-2 flex gap-1" aria-label={t('Saltos: {n}', { n: jumpsLeft })}>
                  {Array.from({ length: knight.jumps }, (_, i) => (
                    <span key={i} className={`h-3 w-6 rounded-full ${i < knight.jumps - jumpsLeft ? 'bg-brand' : 'bg-gray-600'}`} />
                  ))}
                </p>
              </div>
            )}
            {game === 'attacks' && (
              <p className="flex items-center gap-2 font-display text-xl font-bold">
                <PieceImg piece={`w${attack.piece.toUpperCase()}`} size={40} />
                <span>
                  {ATTACK_ASK[attack.piece]}
                  <span className="block text-sm font-semibold text-gray-400">
                    {attack.found.size} / {attack.targets.length}
                  </span>
                </span>
              </p>
            )}
          </div>
          <p className="figure text-5xl leading-none text-brand" aria-label={t('Puntos: {n}', { n: score })}>
            {score}
          </p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[520px] xl:order-1">
        {game === 'color' ? (
          <div className="grid aspect-[2/1] grid-cols-2 gap-3">
            {(['light', 'dark'] as const).map((c) => (
              <button
                key={c}
                className={`rounded-[var(--radius-card)] text-2xl font-extrabold shadow-[0_5px_0_rgb(0_0_0/0.25)] transition-transform active:translate-y-1 active:shadow-none ${c === 'light' ? 'text-[#14121f]' : 'text-white'}`}
                style={{ background: c === 'light' ? 'var(--board-light)' : 'var(--board-dark)' }}
                onClick={() => answerSquare(squareColor(target) === c, {})}
              >
                {c === 'light' ? t('Clara') : t('Oscura')}
              </button>
            ))}
          </div>
        ) : (
          <GridBoard
            pieces={pieces}
            marks={boardMarks}
            labels={labels}
            orientation={orientation}
            coords={coords}
            onTap={onTap}
            label={game === 'find' ? t('Tablero sin coordenadas: toca la casilla') : t('Tablero')}
          />
        )}
      </div>
    </div>
  )
}
