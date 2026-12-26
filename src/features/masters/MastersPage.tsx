import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import data from '../../content/masters.json'
import en from '../../i18n/en/masters'
import Board from '../board/Board'
import MiniBoard from '../board/MiniBoard'
import Icon from '../../ui/Icon'
import KingChip from '../../ui/KingChip'
import Coach from '../../ui/Coach'
import { CoachSays, GlyphTile } from '../../ui/kit'
import { GlossaryScope, GlossText } from '../glossary/Glossary'
import { getEngine } from '../engine/engine'
import { award } from '../gamification/store'
import { getSetting, setSetting } from '../../lib/db'
import { LEVELS } from '../../lib/levels'
import { localSan } from '../../lib/openings'
import { playUci } from '../../lib/chess'
import { buzz } from '../../lib/haptics'
import { useHotkeys } from '../../ui/hotkeys'
import { pillarSoft as soft } from '../lessons/look'
import { getLang, t } from '../../i18n'
import {
  gradeOf,
  guessIndices,
  guessPoints,
  keyIdeas,
  localizeMaster,
  masterPlies,
  mastersXp,
  masterStars,
  POINTS_MAX,
  scoreCp,
  type GuessGrade,
  type MasterGame,
} from '../../lib/masters'

const COLOR = 'var(--color-strategy)'
const BEST_KEY = 'masters:best'
const MASTER_GAMES: MasterGame[] = (data.games as MasterGame[]).map((g) => localizeMaster(g, getLang() === 'en' ? en : undefined))

const GRADE: Record<GuessGrade, { color: string; label: string }> = {
  master: { color: 'var(--color-brand)', label: t('¡Como el maestro!') },
  good: { color: 'var(--color-ok)', label: t('¡También muy buena!') },
  ok: { color: '#ffd25c', label: t('Jugable') },
  weak: { color: 'var(--color-flame)', label: t('Imprecisa') },
  bad: { color: 'var(--color-coral)', label: t('Error') },
}

type Best = Record<string, number>
const loadBest = (): Promise<Best> => getSetting(BEST_KEY, {} as Best)

const useBest = () => {
  const [best, setBest] = useState<Best | null>(null)
  useEffect(() => {
    loadBest().then(setBest, () => setBest({}))
  }, [])
  return best
}

function Stars({ n, size = 16 }: { n: number; size?: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={t('{n} de 3 estrellas', { n })}>
      {[0, 1, 2].map((k) => (
        <span key={k} style={{ color: k < n ? '#ffd25c' : 'var(--color-gray-600)' }}>
          <Icon name="star" size={size} />
        </span>
      ))}
    </span>
  )
}

const maxOf = (g: MasterGame) => guessIndices(g, masterPlies(g)).length * POINTS_MAX
const surname = (name: string) => name.split(' ').at(-1)

/** Pestaña «Maestros» de Lecciones (NEW-010): partidas clásicas por nivel con sus estrellas. */
export function MastersList({ onOpen }: { onOpen: (id: string) => void }) {
  const best = useBest()
  const info = useMemo(() => MASTER_GAMES.map((g) => ({ g, max: maxOf(g), plies: masterPlies(g) })), [])
  const stars = (id: string, max: number) => masterStars(best?.[id] ?? 0, max)
  const total = info.reduce((a, x) => a + stars(x.g.id, x.max), 0)
  return (
    <div className="space-y-5">
      <div
        className="flex items-center gap-3 rounded-[var(--radius-card)] bg-brand-field p-4 text-white"
        style={{ backgroundImage: `radial-gradient(circle at 85% 20%, color-mix(in srgb, ${COLOR} 40%, transparent), transparent 60%)` }}
      >
        <GlyphTile icon="crown" color={COLOR} size={52} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold leading-tight">{t('Adivina la jugada del maestro')}</p>
          <p className="text-sm text-white/75">{t('Juega como los campeones de la historia.')}</p>
        </div>
        <span className="figure flex items-center gap-1 text-2xl tabular-nums text-[#c6f432]" aria-label={t('{n} de {total} estrellas', { n: total, total: info.length * 3 })}>
          <Icon name="star" size={20} />
          {total}
          <span className="text-base text-white/60">/{info.length * 3}</span>
        </span>
      </div>
      {LEVELS.filter((l) => info.some((x) => x.g.level === l.id)).map((l) => (
        <section key={l.id} aria-labelledby={`masters-level-${l.id}`} className="space-y-2.5">
          <h2 id={`masters-level-${l.id}`} className="flex items-center gap-2 text-lg">
            <span className="figure grid h-8 w-8 place-items-center rounded-full bg-gray-800 text-base">{l.id}</span>
            {l.name}
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {info
              .filter((x) => x.g.level === l.id)
              .map(({ g, max, plies }) => (
                <li key={g.id}>
                  <button
                    className="card flex h-full w-full items-center gap-3 p-2.5 text-left transition-[background-color,transform] hover:bg-gray-700 active:scale-[0.98]"
                    onClick={() => onOpen(g.id)}
                    data-testid="master-card"
                  >
                    <MiniBoard fen={plies[g.start].fen} orientation={g.side === 'w' ? 'white' : 'black'} size={64} className="rounded-[10px]" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display font-bold leading-tight" style={{ color: 'color-mix(in srgb, var(--color-strategy) 70%, var(--color-gray-50))' }}>
                        {g.name}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-sm text-gray-300">
                        <KingChip color={g.side === 'w' ? 'white' : 'black'} />
                        <span className="truncate">
                          {surname(g.side === 'w' ? g.white : g.black)} · {g.year}
                        </span>
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1">
                      <Stars n={stars(g.id, max)} />
                      <Icon name="play" size={18} />
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

interface Result {
  ply: number
  points: number
  /** Jugada del alumno (UCI) si no fue la del maestro. */
  uci?: string
}

type Phase = 'guess' | 'thinking' | 'feedback' | 'auto' | 'done'

/** Una partida: el alumno juega las jugadas del ganador; el rival responde solo. */
export function MasterGameView({ id, onExit, onNext }: { id: string; onExit: () => void; onNext?: (id: string) => void }) {
  const game = MASTER_GAMES.find((g) => g.id === id)
  const [round, setRound] = useState(0)
  if (!game) return <p className="text-gray-400">{t('Esta partida no existe.')}</p>
  return <Play key={`${id}:${round}`} game={game} onExit={onExit} onNext={onNext} onRestart={() => setRound((r) => r + 1)} />
}

function Play({ game, onExit, onNext, onRestart }: { game: MasterGame; onExit: () => void; onNext?: (id: string) => void; onRestart: () => void }) {
  const plies = useMemo(() => masterPlies(game), [game])
  const guesses = useMemo(() => guessIndices(game, plies), [game, plies])
  const ideas = useMemo(() => keyIdeas(game, plies), [game, plies])
  const max = guesses.length * POINTS_MAX
  const color = game.side === 'w' ? 'white' : 'black'
  const hero = game.side === 'w' ? game.white : game.black

  const [ply, setPly] = useState(game.start)
  const [phase, setPhase] = useState<Phase>('guess')
  const [results, setResults] = useState<Result[]>([])
  const [record, setRecord] = useState<{ prev: number; xp: number } | null>(null)
  const live = useRef(true)
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
    }
  }, [])

  const score = results.reduce((a, r) => a + r.points, 0)
  const last = results.at(-1)
  const current = last && last.ply === ply ? last : undefined

  /** Avanza tras la jugada del maestro: el rival responde solo y vuelve a tocar adivinar (o se acaba). */
  function advance(from: number) {
    const next = from + 1
    if (next >= plies.length) return finish()
    setPly(next)
    setPhase('auto')
    setTimeout(() => {
      if (!live.current) return
      const after = next + 1
      if (after >= plies.length) return finish(after)
      setPly(after)
      setPhase('guess')
    }, 650)
  }

  function finish(at = plies.length) {
    setPly(at)
    setPhase('done')
  }

  useEffect(() => {
    if (phase !== 'done') return
    const total = results.reduce((a, r) => a + r.points, 0)
    void (async () => {
      const best = await loadBest()
      const prev = best[game.id] ?? 0
      if (total > prev) await setSetting(BEST_KEY, { ...best, [game.id]: total })
      const xp = mastersXp(total)
      await award('masters', xp, `masters:${game.id}`)
      if (live.current) setRecord({ prev, xp })
    })().catch(() => {})
    if (masterStars(total, max) >= 2) void buzz('success')
    // Solo al terminar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  async function onMove(uci: string) {
    if (phase !== 'guess') return
    const p = plies[ply]
    if (uci === p.uci) {
      setResults((r) => [...r, { ply, points: POINTS_MAX }])
      void buzz('light')
      if (ideas.has(ply)) setPhase('feedback')
      else {
        setPhase('auto')
        setTimeout(() => live.current && advance(ply), 450)
      }
      return
    }
    setPhase('thinking')
    // Sin motor (no carga o falla): la jugada no se puede medir y cuenta 0, pero la partida sigue.
    const points = await lossPoints(p.fen, uci).catch(() => 0)
    if (!live.current) return
    setResults((r) => [...r, { ply, points, uci }])
    setPhase('feedback')
  }

  const next = () => phase === 'feedback' && advance(ply)
  useHotkeys({ enter: phase === 'feedback' && next })

  // Posición del tablero: en la respuesta, la del maestro ya jugada; si fallaste, también tu flecha en rojo.
  const shownPly = phase === 'done' ? plies.length : phase === 'feedback' || phase === 'auto' ? Math.min(ply + (current ? 1 : 0), plies.length) : ply
  const fen = shownPly < plies.length ? plies[shownPly].fen : new Chess(plies.at(-1)!.fen).move(plies.at(-1)!.san).after
  const lastMove = shownPly > 0 ? plies[shownPly - 1].uci : undefined

  const hud = (
    <div className="flex items-center gap-3">
      <span
        className="figure flex items-center gap-1.5 rounded-full px-3 py-1.5 text-2xl tabular-nums"
        style={{ background: soft(COLOR, 18), color: 'color-mix(in srgb, var(--color-strategy) 75%, var(--color-gray-50))' }}
        aria-label={t('Puntos: {n}', { n: score })}
        key={score}
      >
        <Icon name="star" size={20} />
        {score}
        <span className="text-sm text-gray-300">/{max}</span>
      </span>
      <span className="ml-auto flex flex-wrap justify-end gap-1" aria-label={t('{done} de {total}', { done: results.length, total: guesses.length })}>
        {guesses.map((g, k) => {
          const r = results[k]
          return (
            <span
              key={g}
              className={`h-2.5 w-2.5 rounded-full ${!r && g === ply && phase === 'guess' ? 'bg-gray-300' : !r ? 'bg-gray-700' : ''} ${ideas.has(g) ? 'ring-2 ring-[#ffd25c]/60' : ''}`}
              style={r ? { background: GRADE[gradeOf(r.points)].color } : undefined}
            />
          )
        })}
      </span>
    </div>
  )

  const header = (
    <div className="flex items-center gap-3">
      <button className="btn btn-ghost h-11 w-11 shrink-0 p-0" onClick={onExit} aria-label={t('Volver')}>
        <Icon name="back" size={20} />
      </button>
      <div className="min-w-0">
        <h1 className="truncate font-display text-xl font-bold leading-tight">{game.name}</h1>
        <p className="truncate text-sm text-gray-400">
          {game.white} – {game.black} · {game.place} {game.year}
        </p>
      </div>
    </div>
  )

  if (phase === 'done') {
    const stars = masterStars(score, max)
    const nextGame = MASTER_GAMES[MASTER_GAMES.findIndex((g) => g.id === game.id) + 1]
    return (
      <div className="mx-auto max-w-xl space-y-4">
        {header}
        <div className="flex animate-pop flex-col items-center gap-3 rounded-[var(--radius-lg)] bg-brand-field p-6 text-center text-white">
          <div className="flex items-center gap-4">
            <Coach mood={stars >= 2 ? 'celebra' : 'anima'} size={96} />
            <MiniBoard fen={fen} orientation={color} size={96} className="rounded-[10px]" />
          </div>
          <Stars n={stars} size={36} />
          <p className="figure text-6xl leading-none text-[#c6f432]">
            {score}
            <span className="text-2xl text-white/60">/{max}</span>
          </p>
          <p className="text-sm text-white/80">{t('{n} jugadas como {who}', { n: results.filter((r) => r.points === POINTS_MAX).length, who: surname(hero) ?? hero })}</p>
          {record && score > record.prev && record.prev > 0 && <p className="font-bold text-[#c6f432]">{t('¡Nuevo récord!')}</p>}
          {record && <p className="text-sm font-bold text-white/80">+{record.xp} XP</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {nextGame && onNext && (
            <button className="btn btn-primary min-h-12 flex-1 text-base" onClick={() => onNext(nextGame.id)}>
              {t('Siguiente partida')}
              <Icon name="arrow" size={18} />
            </button>
          )}
          <button className="btn min-h-12 flex-1" onClick={onRestart}>
            <Icon name="refresh" size={18} />
            {t('Repetir')}
          </button>
        </div>
      </div>
    )
  }

  const p = plies[ply]
  const grade = current ? gradeOf(current.points) : undefined
  const idea = current ? ideas.get(ply) : undefined
  return (
    <div className="space-y-4">
      {header}
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(240px,320px)] lg:max-w-[920px]">
        <div className="space-y-3">
          <div className="md:hidden">{hud}</div>
          <Board
            fen={fen}
            orientation={color}
            movable={phase === 'guess' ? color : 'none'}
            lastMove={lastMove}
            redArrows={phase === 'feedback' && current?.uci ? [current.uci] : undefined}
            onMove={(uci) => void onMove(uci)}
            announce={grade ? GRADE[grade].label : undefined}
          />
        </div>
        <div className="space-y-4">
          <div className="hidden md:block">{hud}</div>
          {phase === 'guess' || phase === 'auto' ? (
            <CoachSays
              mood="piensa"
              title={
                <span className="flex items-center gap-2">
                  <KingChip color={color} />
                  {t('¿Qué jugó {who}?', { who: surname(hero) ?? hero })}
                </span>
              }
            />
          ) : phase === 'thinking' ? (
            <CoachSays mood="piensa" title={t('Comparando con el motor…')} />
          ) : (
            current &&
            grade && (
              <GlossaryScope key={ply}>
                <CoachSays
                  mood={grade === 'master' ? 'celebra' : grade === 'good' ? 'acierto' : idea ? 'explica' : 'corrige'}
                  tone={grade === 'master' || grade === 'good' ? 'ok' : grade === 'bad' ? 'bad' : undefined}
                  title={
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full px-2.5 py-0.5 text-base font-black text-[#14121f]" style={{ background: GRADE[grade].color }}>
                        +{current.points}
                      </span>
                      {GRADE[grade].label}
                    </span>
                  }
                >
                  {current.uci && (
                    <p className="flex flex-wrap items-center gap-2 font-display text-lg">
                      <span className="text-coral line-through decoration-2">{sanOfUci(p.fen, current.uci)}</span>
                      <Icon name="arrow" size={16} />
                      <span className="font-bold text-gray-50">{localSan(p.san)}</span>
                    </p>
                  )}
                  {idea && (
                    <p className="flex gap-2">
                      <span style={{ color: '#ffd25c' }} aria-hidden="true">
                        <Icon name="bulb" size={18} />
                      </span>
                      <span>
                        <GlossText text={idea} />
                      </span>
                    </p>
                  )}
                </CoachSays>
              </GlossaryScope>
            )
          )}
          {phase === 'feedback' && (
            <button className="btn btn-primary min-h-12 w-full text-base sm:w-auto sm:px-8" onClick={next} autoFocus>
              {t('Continuar')}
              <Icon name="arrow" size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const sanOfUci = (fen: string, uci: string) => {
  const c = new Chess(fen)
  const m = playUci(c, uci)
  return m ? localSan(m.san) : uci
}

/** Puntos de una jugada distinta de la del maestro: lo que pierde frente a la mejor del motor. */
async function lossPoints(fen: string, uci: string): Promise<number> {
  const after = new Chess(fen)
  if (!playUci(after, uci)) return 0
  if (after.isCheckmate()) return guessPoints(0)
  const engine = getEngine()
  const best = await engine.lines(fen, 12, 1, 1500)
  const bestCp = best.lines[0] ? scoreCp(best.lines[0]) : 0
  const played = after.isDraw() ? 0 : -scoreCp((await engine.lines(after.fen(), 12, 1, 1500)).lines[0] ?? {})
  return guessPoints(Math.max(0, bestCp - played))
}
