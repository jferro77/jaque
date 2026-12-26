import { useCallback, useEffect, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import Board from '../board/Board'
import Icon from '../../ui/Icon'
import KingChip from '../../ui/KingChip'
import Coach from '../../ui/Coach'
import { CoachSays } from '../../ui/kit'
import Notice from '../../ui/Notice'
import WhyWrong from '../engine/WhyWrong'
import { getEngine } from '../engine/engine'
import { playUci, sanOf } from '../../lib/chess'
import { localSan } from '../../lib/openings'
import { db, getProfile, getSetting, setSetting } from '../../lib/db'
import { fetchJson } from '../../lib/fetchJson'
import { buildRounds, nextStreak, optionsOf, roundsFromMistakes, roundsFromPuzzles, type SafeRound, type SafeTuple } from '../../lib/safeMove'
import { award } from '../gamification/store'
import { pillarSoft as soft } from '../lessons/look'
import { t } from '../../i18n'
import { coachLine } from '../../lib/coachLines'
import { useHotkeys } from '../../ui/hotkeys'

const SIZE = 10
const BEST_KEY = 'safe:best'
const TACTICS = 'var(--color-tactics)'
/** Colores de los pinceles `blue` y `yellow` de chessground: los mismos en los botones A y B. */
const AB = [
  { brush: 'blue', color: '#2f6fe0', label: 'A' },
  { brush: 'yellow', color: '#e68f00', label: 'B' },
] as const

let dataP: Promise<SafeTuple[]> | null = null
function loadPuzzleRounds(): Promise<SafeTuple[]> {
  if (!dataP) {
    const p = fetchJson<{ items: SafeTuple[] }>(`${import.meta.env.BASE_URL}data/safe-moves.json`, t('las posiciones')).then((d) => d.items)
    dataP = p
    p.catch(() => {
      if (dataP === p) dataP = null
    })
  }
  return dataP
}

async function loadRounds(): Promise<SafeRound[]> {
  const [mistakes, items, prof] = await Promise.all([db.mistakes.toArray(), loadPuzzleRounds(), getProfile()])
  return buildRounds(roundsFromMistakes(mistakes), roundsFromPuzzles(items, prof.puzzle.rating, SIZE), SIZE)
}

const san = (fen: string, uci: string) => localSan(sanOf(fen, uci) ?? uci)

/**
 * NEW-006 «¿Cuál no pierde?»: dos jugadas con flecha (A y B); hay que elegir la que no pierde.
 * Acertar por azar sale la mitad de las veces, así que lo que cuenta es la racha.
 */
export default function SafeMoveGame({ onOpenGame }: { onOpenGame: (gameId: string, ply: number) => void }) {
  const [rounds, setRounds] = useState<SafeRound[] | null>(null)
  const [error, setError] = useState(false)
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [why, setWhy] = useState<{ fen: string; refute?: string } | null>(null)
  const [streak, setStreak] = useState({ streak: 0, best: 0 })
  const [record, setRecord] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  /** MEJ-011: la racha se celebra con frases distintas. */
  const [streakLine, setStreakLine] = useState('')
  const [batch, setBatch] = useState(0)
  const [, setTick] = useState(0)

  useEffect(() => {
    void getSetting<number>(BEST_KEY, 0).then(setRecord)
  }, [])
  useEffect(() => {
    let live = true
    loadRounds().then(
      (r) => live && setRounds(r),
      (e) => {
        console.error('[jaque] ¿Cuál no pierde?', e)
        if (live) setError(true)
      },
    )
    return () => {
      live = false
    }
  }, [batch])

  const round = rounds?.[i]
  const choose = useCallback(
    (uci: string) => {
      if (!round || picked) return
      const ok = uci === round.safe
      setPicked(uci)
      setResults((r) => [...r, ok])
      const s = nextStreak(streak, ok)
      setStreak({ streak: s.streak, best: s.best })
      if (ok && s.streak >= 3) setStreakLine(coachLine('streak', { n: s.streak }))
      if (s.xp) void award('mistake', s.xp, `safe:${s.streak}`)
      if (s.best > record) {
        setRecord(s.best)
        void setSetting(BEST_KEY, s.best)
      }
    },
    [round, picked, streak, record],
  )

  async function showWhy() {
    if (!round) return
    const after = new Chess(round.fen)
    if (!playUci(after, round.blunder)) return
    setWhy({ fen: after.fen(), refute: round.refute })
    if (!round.refute) {
      const ev = await getEngine().lines(after.fen(), 10, 1).catch(() => null)
      const refute = ev?.lines[0]?.pv[0]
      if (refute) setWhy((w) => w && { ...w, refute })
    }
  }

  function next() {
    setPicked(null)
    setWhy(null)
    setI((n) => n + 1)
  }
  function again() {
    setRounds(null)
    setI(0)
    setResults([])
    setPicked(null)
    setWhy(null)
    setStreak({ streak: 0, best: 0 })
    setBatch((b) => b + 1)
  }

  // MEJ-008: A / B eligen, Enter pasa a la siguiente.
  const ab = round ? optionsOf(round) : []

  useHotkeys({ a: !!round && !picked && (() => choose(ab[0])), b: !!round && !picked && (() => choose(ab[1])), enter: !!picked && next })

  if (error)
    return (
      <Notice title={t('No se pudieron cargar las posiciones')} actions={[{ label: t('Reintentar'), primary: true, onClick: () => (setError(false), again()) }]}>
        {t('Comprueba la conexión e inténtalo de nuevo.')}
      </Notice>
    )
  if (!rounds) return <p className="text-gray-400">{t('Cargando…')}</p>

  const hud = (
    <div className="flex items-center gap-3">
      <span
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-2xl font-bold tabular-nums ${streak.streak >= 3 ? 'animate-pop' : ''}`}
        key={streak.streak}
        style={{ background: soft('var(--color-flame)', 18), color: 'var(--color-flame)' }}
        aria-label={t('Racha: {n}', { n: streak.streak })}
      >
        <Icon name="flame" size={22} />
        {streak.streak}
      </span>
      <span className="flex items-center gap-1 text-sm font-bold text-gray-300" aria-label={t('Récord: {n}', { n: record })}>
        <Icon name="trophy" size={18} />
        {record}
      </span>
      <span className="ml-auto flex gap-1" aria-label={t('{done} de {total}', { done: results.length, total: rounds.length })}>
        {rounds.map((_, k) => (
          <span
            key={k}
            className={`h-2.5 w-2.5 rounded-full ${k < results.length ? (results[k] ? 'bg-ok' : 'bg-coral') : k === i ? 'bg-gray-300' : 'bg-gray-700'}`}
          />
        ))}
      </span>
    </div>
  )

  if (!round) {
    const won = results.filter(Boolean).length
    return (
      <div className="space-y-4">
        {hud}
        <div className="flex animate-pop flex-col items-center gap-3 rounded-[var(--radius-lg)] bg-brand-field p-6 text-center text-white">
          <Coach mood={streak.best >= 5 ? 'celebra' : 'anima'} size={96} />
          <p className="eyebrow !text-white/75">{t('Mejor racha')}</p>
          <p className="figure text-6xl leading-none text-[#c6f432]">{streak.best}</p>
          <p className="text-sm text-white/80">{t('{done} de {total}', { done: won, total: results.length })}</p>
          {streak.best >= record && streak.best > 0 && <p className="font-bold text-[#c6f432]">{t('¡Nuevo récord!')}</p>}
        </div>
        <button className="btn btn-primary min-h-12 w-full text-base" onClick={again}>
          <Icon name="refresh" size={18} />
          {t('Otra tanda')}
        </button>
      </div>
    )
  }

  const opts = optionsOf(round)
  const ok = picked === round.safe
  const boardFen = why?.fen ?? round.fen
  const arrows = picked
    ? { arrows: why ? [] : [round.safe], redArrows: why ? (why.refute ? [why.refute] : []) : [round.blunder] }
    : { brushArrows: opts.map((uci, k) => ({ uci, brush: AB[k].brush })) }

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,520px)_1fr]">
      <div className="space-y-3">
        <div className="md:hidden">{hud}</div>
        <Board
          key={round.id}
          fen={boardFen}
          orientation={round.color}
          movable={picked ? 'none' : round.color}
          lastMove={why ? round.blunder : undefined}
          {...arrows}
          onMove={(uci) => {
            if (opts.includes(uci)) choose(uci)
            else setTick((n) => n + 1) // otra jugada: la pieza vuelve a su sitio
          }}
          announce={picked ? (ok ? t('Correcto') : t('Incorrecto')) : undefined}
        />
      </div>
      <div className="space-y-4">
        <div className="hidden md:block">{hud}</div>

        <div className="grid grid-cols-2 gap-3">
          {opts.map((uci, k) => {
            const isSafe = uci === round.safe
            const state = !picked ? 'idle' : isSafe ? 'safe' : 'bad'
            const bg = state === 'idle' ? AB[k].color : state === 'safe' ? 'var(--color-ok)' : 'var(--color-coral)'
            return (
              <button
                key={uci}
                className={`flex min-h-20 flex-col items-center justify-center gap-0.5 rounded-[18px] font-display text-[#14121f] transition-transform active:translate-y-[3px] active:scale-[0.98] disabled:active:translate-y-0 ${picked === uci ? 'animate-pop' : ''} ${picked && picked !== uci && !isSafe ? 'opacity-60' : ''}`}
                style={{ background: bg, boxShadow: `0 4px 0 ${soft(bg, 55)}` }}
                disabled={!!picked}
                onClick={() => choose(uci)}
                aria-label={`${AB[k].label}: ${san(round.fen, uci)}`}
              >
                <span className="flex items-center gap-1 rounded-full bg-[#14121f] px-2 text-sm font-black text-white">
                  {AB[k].label}
                  {state !== 'idle' && <Icon name={isSafe ? 'check' : 'close'} size={14} />}
                </span>
                <span className="text-2xl font-bold">{san(round.fen, uci)}</span>
              </button>
            )
          })}
        </div>

        <CoachSays
          mood={!picked ? 'piensa' : ok ? (streak.streak >= 3 ? 'celebra' : 'acierto') : 'corrige'}
          tone={!picked ? undefined : ok ? 'ok' : 'bad'}
          title={
            !picked ? (
              <span className="flex items-center gap-2">
                <KingChip color={round.color} />
                {t('¿Cuál no pierde?')}
              </span>
            ) : ok ? (
              streak.streak >= 3 ? streakLine : t('¡Esa no pierde!')
            ) : (
              t('¡Esa pierde!')
            )
          }
        >
          {picked && why && <WhyWrong move={{ fen: round.fen, wrong: round.blunder, correct: [round.safe] }} showIdea />}
        </CoachSays>
        {picked && (
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary min-h-12 flex-1 text-base sm:flex-none sm:px-8" onClick={next}>
              {t('Siguiente')}
              <Icon name="arrow" size={18} />
            </button>
            {!why && (
              <button className="btn" onClick={() => void showWhy()}>
                <Icon name="eye" size={18} />
                {t('¿Por qué pierde?')}
              </button>
            )}
            {round.source === 'mine' && round.gameId && (
              <button className="btn" onClick={() => onOpenGame(round.gameId!, round.ply ?? 0)}>
                <Icon name="games" size={18} />
                {t('Ver en la partida')}
              </button>
            )}
          </div>
        )}
        {round.source === 'mine' && (
          <p className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: TACTICS }}>
            <Icon name="games" size={16} />
            {t('De tu partida')}
          </p>
        )}
      </div>
    </div>
  )
}
