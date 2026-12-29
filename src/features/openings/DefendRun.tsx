import { findBait } from '../../content/baits'
import { isTrapRep } from '../../content/guideIndex'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import Board from '../board/Board'
import { playUci, uciLineToSan } from '../../lib/chess'
import { db, gradeCard, type RepertoireLine } from '../../lib/db'
import { gradeFromResult, Rating, type SrsCard } from '../../lib/srs'
import { openingCardId, localSan } from '../../lib/openings'
import { openingXp } from '../../lib/xp'
import { cardHealth, isRescue } from '../../lib/memory'
import { DEFEND_ROUNDS, endedLine, expectedMoves, lineUrgency, liveLines, rivalMove, roundColor, userTurn } from '../../lib/defend'
import { gradablePlies } from './guideStore'
import { newSessionId, nextCombo, type SessionResult } from '../../lib/session'
import { award } from '../gamification/store'
import SessionEnd from '../gamification/SessionEnd'
import { ComboBadge, GameButton, RescueTag } from '../../ui/game'
import { CoachSays, GlyphTile } from '../../ui/kit'
import Coach from '../../ui/Coach'
import { juice } from '../../ui/juice'
import { t } from '../../i18n'

/*
 * Diversión F6 · «Defiende tu repertorio»: el repaso de aperturas como partidas rápidas. Cada ronda empieza desde el
 * principio y el rival juega, en cada bifurcación, la desviación que lleva a tu línea más débil (`lib/defend.ts`).
 * Ronda sin fallos = combo; si esa línea estaba a punto de olvidarse, rescate. Acaba en la pantalla de fin común.
 */

const OPENINGS = 'var(--color-openings)'

interface Pool {
  lines: RepertoireLine[]
  /** Peor salud de cada línea (0–1). */
  health: Map<string, number>
  /** Líneas con alguna jugada a punto de olvidarse. */
  rescue: Set<string>
}

async function loadPool(): Promise<Pool> {
  const now = Date.now()
  const [all, cards] = await Promise.all([db.repertoire.toArray(), db.cards.where('kind').equals('opening').toArray()])
  const byLine = new Map<string, SrsCard[]>()
  for (const c of cards) byLine.set(c.ref, [...(byLine.get(c.ref) ?? []), c])
  // Solo líneas ya aprendidas (con tarjetas): lo nuevo se aprende primero en Aperturas.
  // Las trampas, al final: la jugada que se dice cuando fallas es la buena, no el cebo.
  const lines = all.filter((l) => byLine.has(l.id) && l.uci.length > 0).sort((a, b) => Number(isTrapRep(a.repId)) - Number(isTrapRep(b.repId)))
  const health = new Map(lines.map((l) => [l.id, Math.min(...byLine.get(l.id)!.map((c) => cardHealth(c, now)))]))
  const rescue = new Set(lines.filter((l) => byLine.get(l.id)!.some((c) => isRescue(c, now))).map((l) => l.id))
  return { lines, health, rescue }
}

export default function DefendRun({ onExit, onOpenings }: { onExit: () => void; onOpenings: () => void }) {
  const [pool, setPool] = useState<Pool | null>(null)
  const [round, setRound] = useState(0)
  /** Líneas ya jugadas en la tanda (el rival busca otras ramas). */
  const [playedLines, setPlayedLines] = useState<string[]>([])
  const [played, setPlayed] = useState<string[]>([])
  const [errors, setErrors] = useState<Set<number>>(new Set())
  const [hint, setHint] = useState<string | null>(null)
  /** Lo último que jugaste es una trampa de una guía. */
  const [bait, setBait] = useState(false)
  const [ended, setEnded] = useState<{ line: RepertoireLine; clean: boolean; rescue: boolean } | null>(null)
  const [stats, setStats] = useState({ firstTry: 0, combo: 0, best: 0, xp: 0, rescues: 0 })
  const [sessionId, setSessionId] = useState(() => newSessionId())
  const [result, setResult] = useState<SessionResult | null>(null)
  const [tie] = useState(() => Math.random())
  const moveStart = useRef(0)
  const times = useRef<Record<number, number>>({})

  useEffect(() => {
    loadPool().then(
      (p) => {
        moveStart.current = Date.now()
        setPool(p)
      },
      (e) => console.error('[jaque] Defiende:', e),
    )
  }, [])

  const rounds = pool ? Math.min(DEFEND_ROUNDS, pool.lines.length) : 0
  const urgency = useMemo(() => (id: string) => lineUrgency(pool?.health.get(id) ?? 1, playedLines.includes(id)), [pool, playedLines])
  /** Color de esta ronda: el de la línea más urgente aún sin jugar. */
  const color = useMemo(() => (pool ? roundColor(pool.lines, urgency) : null), [pool, urgency])
  const lines = useMemo(() => (pool && color ? pool.lines.filter((l) => l.color === color) : []), [pool, color])

  const fen = useMemo(() => {
    const c = new Chess()
    for (const u of played) playUci(c, u)
    return c.fen()
  }, [played])

  /** Fin de ronda: ya no queda ninguna línea viva. Califica la línea jugada, da su XP y sube (o corta) el combo. */
  function endRound(moves: string[], errs: Set<number>) {
    const line = pool && endedLine(lines, moves)
    if (!pool || !line) return
    const clean = errs.size === 0
    const rescue = clean && pool.rescue.has(line.id)
    setEnded({ line, clean, rescue })
    const userPlies = line.uci.map((_, i) => i).filter((i) => userTurn(line.color, i))
    const ms = { ...times.current }
    void gradablePlies(line, userPlies).then(async (plies) => {
      for (const i of plies) await gradeCard('opening', openingCardId(line.id, i), line.id, errs.has(i) ? Rating.Again : gradeFromResult({ correct: true, ms: ms[i] }))
    })
    const xp = openingXp(userPlies.length - [...errs].filter((i) => userPlies.includes(i)).length)
    // Diversión F9: una línea ya premiada hoy no vuelve a dar XP (el contador se corrige al saberlo).
    void award('opening', xp, line.id, { oncePerDay: true }).then((a) => {
      if (a.amount < xp) setStats((s) => ({ ...s, xp: s.xp - xp + a.amount }))
    })
    const combo = nextCombo(stats.combo, clean)
    setStats((s) => ({ firstTry: s.firstTry + (clean ? 1 : 0), combo, best: Math.max(s.best, combo), xp: s.xp + xp, rescues: s.rescues + (rescue ? 1 : 0) }))
    if (clean) juice(combo >= 2 ? 'combo' : 'correct', { combo })
  }

  /** Añade una jugada; si con ella ya no queda línea viva, la ronda acaba. */
  function advance(moves: string[], errs: Set<number>) {
    setPlayed(moves)
    moveStart.current = Date.now()
    if (!liveLines(lines, moves).length) endRound(moves, errs)
  }

  // Turno del rival: juega la desviación hacia tu línea más débil.
  const live = liveLines(lines, played)
  const rivalToMove = !!color && !ended && live.length > 0 && !userTurn(color, played.length)
  const advanceRef = useRef(advance)
  useEffect(() => {
    advanceRef.current = advance
  })
  useEffect(() => {
    if (!rivalToMove) return
    const id = window.setTimeout(() => {
      const m = rivalMove(lines, played, urgency, tie)
      if (m) advanceRef.current([...played, m], errors)
    }, 450)
    return () => window.clearTimeout(id)
  }, [rivalToMove, lines, played, urgency, tie, errors])

  if (!pool) return <p className="text-gray-400">{t('Preparando tu repertorio…')}</p>
  if (!pool.lines.length)
    return (
      <div className="card animate-pop mx-auto max-w-md space-y-4 text-center" data-testid="defend-empty">
        <div className="flex justify-center">
          <Coach mood="explica" size={72} />
        </div>
        <h1 className="page-title">{t('Defiende tu repertorio')}</h1>
        <p className="text-gray-300">{t('Aprende primero alguna línea de tu repertorio; luego el rival te pondrá a prueba con sus desviaciones.')}</p>
        <GameButton icon="book" onClick={onOpenings}>
          {t('Ir a Aperturas')}
        </GameButton>
      </div>
    )

  if (result)
    return (
      <SessionEnd
        result={result}
        primary={{ label: t('Volver'), onClick: onExit }}
        actions={[
          {
            label: t('Otra tanda'),
            testId: 'defend-again',
            onClick: () => {
              setResult(null)
              setStats({ firstTry: 0, combo: 0, best: 0, xp: 0, rescues: 0 })
              setPlayedLines([])
              setPlayed([])
              setErrors(new Set())
              setEnded(null)
              setRound(0)
              setSessionId(newSessionId())
              void loadPool().then(setPool)
            },
          },
        ]}
      >
        <p className="text-sm text-gray-300">{t('Las líneas que fallaste volverán antes.')}</p>
      </SessionEnd>
    )

  const expected = color && !ended && userTurn(color, played.length) ? expectedMoves(lines, played) : []
  const onMove = async (uci: string) => {
    if (!expected.length) return
    if (expected.includes(uci)) {
      times.current[played.length] = Date.now() - moveStart.current
      setHint(null)
      setBait(false)
      advance([...played, uci], errors)
    } else if (await findBait(color!, uciLineToSan(new Chess().fen(), played), sanAt(fen, uci))) {
      // El cebo de una trampa de tus guías no es un fallo, pero aquí se defiende la línea.
      setBait(true)
      setHint(expected[0])
    } else {
      setBait(false)
      if (!errors.has(played.length)) juice('wrong')
      setErrors(new Set(errors).add(played.length))
      setHint(expected[0])
    }
  }
  const nextRound = () => {
    if (!ended) return
    if (round + 1 >= rounds) {
      setResult({ kind: 'defend', total: rounds, firstTry: stats.firstTry, bestCombo: stats.best, xp: stats.xp, id: sessionId, rescues: stats.rescues })
      return
    }
    setPlayedLines([...playedLines, ended.line.id])
    setPlayed([])
    setErrors(new Set())
    setHint(null)
    setEnded(null)
    times.current = {}
    moveStart.current = Date.now()
    setRound(round + 1)
  }
  const sans = uciLineToSan(new Chess().fen(), played).map(localSan)
  const lineName = ended ? (ended.line.repId ? ended.line.name.split(' — ').slice(1).join(' — ') || ended.line.name : ended.line.name) : ''

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,560px)_1fr]" data-testid="defend-run">
      <Board
        fen={fen}
        orientation={color ?? 'white'}
        movable={expected.length ? (color ?? 'none') : 'none'}
        lastMove={played.length ? played[played.length - 1] : undefined}
        redArrows={hint ? [hint] : undefined}
        onMove={(uci) => void onMove(uci)}
      />
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <GlyphTile icon="openings" color={OPENINGS} size={44} />
          <div className="min-w-0 flex-1">
            <h1 className="text-xl leading-tight">{t('Defiende tu repertorio')}</h1>
            <p className="text-sm font-bold" style={{ color: OPENINGS }}>
              {t('Ronda {n} de {total}', { n: round + 1, total: rounds })} · {color === 'white' ? t('Con blancas') : t('Con negras')}
            </p>
          </div>
          <button className="btn btn-ghost shrink-0" onClick={onExit}>
            {t('Salir')}
          </button>
        </div>
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: rounds }, (_, i) => (
            <span key={i} className={`h-2.5 flex-1 rounded-full ${i < round || (i === round && ended) ? 'bg-ok' : i === round ? 'bg-openings' : 'bg-gray-700'}`} />
          ))}
        </div>
        <div className="flex min-h-8 flex-wrap items-center gap-2">
          <ComboBadge combo={stats.combo} />
          {ended?.rescue && <RescueTag />}
        </div>
        <p className="font-mono text-sm text-gray-300" data-testid="defend-moves">
          {sans.map((s, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${s}` : s)).join(' ') || '—'}
        </p>
        {!ended && (
          <p className="font-semibold text-gray-200">
            {rivalToMove ? t('El rival piensa…') : hint && bait ? t('¡Eso es una trampa de tu guía! Aquí seguimos con {best}.', { best: localSan(sanAt(fen, hint)) }) : hint ? t('En tu repertorio se juega {move}. Juégala para seguir.', { move: localSan(sanAt(fen, hint)) }) : t('Tu turno: ¿qué juegas aquí?')}
          </p>
        )}
        {ended && (
          <CoachSays mood={ended.clean ? 'celebra' : 'acierto'} tone="ok" title={ended.clean ? t('¡Línea defendida!') : t('Línea completada')}>
            <p className="font-semibold" data-testid="defend-line">{t('Era: {name}', { name: lineName })}</p>
            {!ended.clean && <p className="text-sm">{t('Los fallos volverán antes en tu repaso.')}</p>}
          </CoachSays>
        )}
        {ended && (
          <GameButton icon="bolt" onClick={nextRound}>
            <span data-testid="defend-next">{round + 1 >= rounds ? t('Ver resultado') : t('Siguiente ronda')}</span>
          </GameButton>
        )}
      </div>
    </div>
  )
}

function sanAt(fen: string, uci: string): string {
  const c = new Chess(fen)
  return playUci(c, uci)?.san ?? uci
}
