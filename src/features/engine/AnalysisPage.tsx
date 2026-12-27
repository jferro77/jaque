import { Fragment, lazy, Suspense, useEffect, useState } from 'react'
import { ScreenTitle } from '../../ui/game'
import { Chess, startPosition } from '../../lib/chessjs'
import Board from '../board/Board'
import EvalPanel from './EvalPanel'
import PositionEditor from './PositionEditor'
import { toBoardArrows } from '../review/arrows'
import { readVariant } from '../../lib/gameKind'
import { setupFromFen, setupIssue } from '../../lib/positionSetup'
import Icon from '../../ui/Icon'
import { gameStatus, moveToUci, playUci, positionKey, turnColor, type Color } from '../../lib/chess'
import { navArrow } from '../../lib/keys'
import { localSan } from '../../lib/openings'
import type { Score } from '../../lib/review'
import EvalBar from '../../ui/EvalBar'
import { t } from '../../i18n'
import { useHotkeys } from '../../ui/hotkeys'
import { addMove, branchesAt, continuation, fromLine, newTree, pathTo, type VariationTree } from '../../lib/variationTree'
import { is960Fen } from '../../lib/uci'
import ShareMenu from '../../ui/ShareMenu'
import { pgnDate, toPgn } from '../../lib/share'

const SaveGame = lazy(() => import('../review/SaveGame'))
const START = new Chess().fen()

/** Lee un FEN o un PGN pegado; devuelve el árbol (la partida como línea principal) o null si no se entiende. */
function parsePosition(text: string): VariationTree | null {
  const input = text.trim()
  if (!input) return null
  const start = startPosition(input)
  if (start) {
    // Una posición imposible (el que no mueve, en jaque) puede tumbar el motor.
    return setupIssue(setupFromFen(start)) ? null : newTree(start)
  }
  // No es un FEN: se prueba como PGN. Las variantes con otras reglas no se pueden analizar.
  if (!readVariant(/\[Variant\s+"([^"]*)"/i.exec(input)?.[1])) return null
  try {
    const game = new Chess()
    game.loadPgn(input)
    const moves = game.history({ verbose: true })
    if (!moves.length) return null
    return fromLine(moves[0].before, moves.map(moveToUci))
  } catch {
    return null
  }
}

/** Tablero libre con jugadas legales, análisis de Stockfish, lista de jugadas y carga de FEN o PGN. */
export default function AnalysisPage({ onPlay, onSaved }: { onPlay?: (fen: string, color: Color) => void; onSaved: (gameId: string) => void }) {
  // Árbol de variantes (NEW-020): jugar desde el medio abre una rama sin borrar lo que venía después.
  const [tree, setTree] = useState<VariationTree>(() => newTree(START))
  const [at, setAt] = useState(tree.root)
  const [flip, setFlip] = useState(false)
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  const [engineOn, setEngineOn] = useState(true)
  const [score, setScore] = useState<Score | null>(null)
  const [best, setBest] = useState<{ fen: string; uci: string } | null>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const cur = tree.nodes[at]
  const atStart = cur.parent === null
  const atEnd = cur.children.length === 0
  const step = (d: number) => setAt((id) => (d < 0 ? tree.nodes[id].parent ?? id : tree.nodes[id].children[0] ?? id))

  useEffect(() => {
    if (editing || saving) return
    const onKey = (e: KeyboardEvent) => {
      const d = navArrow(e)
      if (d) setAt((id) => (d < 0 ? tree.nodes[id].parent ?? id : tree.nodes[id].children[0] ?? id))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tree, editing, saving])

  // MEJ-008: Inicio/Fin, F girar (las flechas, arriba).
  useHotkeys({ home: !editing && (() => setAt(tree.root)), end: !editing && (() => setAt(continuation(tree, at).at(-1) ?? at)), f: !editing && (() => setFlip((f) => !f)) })

  /** La línea hasta la posición actual y lo que sigue en ella. */
  const line = () => [...pathTo(tree, at), ...continuation(tree, at)].map((id) => tree.nodes[id])

  function showEditor(open: boolean) {
    setEditing(open)
    window.scrollTo({ top: 0 })
  }

  function onMove(uci: string) {
    if (!playUci(new Chess(cur.fen), uci)) return
    const r = addMove(tree, at, uci)
    if (!r) return
    setTree(r.tree)
    setAt(r.id)
  }

  // Numeración según quién empieza (un FEN o PGN puede empezar con las negras).
  const [, turn, , , , full] = tree.nodes[tree.root].fen.split(' ')
  const number = (ply: number, first: boolean) => {
    const p = ply + (turn === 'b' ? 1 : 0)
    const n = Number(full) + Math.floor(p / 2)
    return p % 2 === 0 ? `${n}.` : first ? `${n}…` : ''
  }
  /** Una línea (primer nodo y su continuación), con sus variantes entre paréntesis tras cada jugada. */
  const renderLine = (first: string, nested: boolean) => {
    const ids = [first, ...continuation(tree, first)]
    let needNum = true
    return ids.map((id) => {
      const n = tree.nodes[id]
      const branches = branchesAt(tree, n.parent!)
      const showNum = needNum
      needNum = false
      const el = (
        <Fragment key={id}>
          <li className="flex items-center gap-1">
            {number(n.ply, showNum) && <span className="text-gray-400">{number(n.ply, showNum)}</span>}
            <button
              className={`rounded-lg px-1.5 py-0.5 ${nested ? 'text-gray-300' : 'font-semibold'} ${at === id ? 'bg-gray-600 text-gray-100' : 'hover:bg-gray-700'}`}
              aria-current={at === id ? 'step' : undefined}
              onClick={() => setAt(id)}
            >
              {localSan(n.san)}
            </button>
          </li>
          {tree.nodes[n.parent!].children[0] === id &&
            branches.map((b) => (
              <li key={`v${b}`} className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[13px]">
                <span className="font-bold text-calc">(</span>
                <ol className="contents">{renderLine(b, true)}</ol>
                <span className="font-bold text-calc">)</span>
              </li>
            ))}
        </Fragment>
      )
      if (tree.nodes[n.parent!].children[0] === id && branches.length) needNum = true
      return el
    })
  }

  if (editing)
    return (
      <div className="space-y-3">
        <ScreenTitle icon="target" color="var(--color-analysis)" title={t('Tu posición')} />
        <PositionEditor
          fen={cur.fen}
          orientation={flip ? 'black' : 'white'}
          onCancel={() => showEditor(false)}
          onDone={(fen) => {
            // Sin cambios, se conservan las jugadas que hubiera.
            if (positionKey(fen) !== positionKey(cur.fen)) {
              const fresh = newTree(fen)
              setTree(fresh)
              setAt(fresh.root)
            }
            setEngineOn(true)
            showEditor(false)
          }}
        />
      </div>
    )

  return (
    <div className="space-y-3">
      <ScreenTitle icon="target" color="var(--color-analysis)" title={t('Análisis')} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
        <div className="space-y-2 md:w-[clamp(300px,calc(100dvh-245px),min(560px,55vw))]">
          <Board
            fen={cur.fen}
            orientation={flip ? 'black' : 'white'}
            movable="both"
            lastMove={cur.uci || undefined}
            onMove={onMove}
            brushArrows={engineOn && best?.fen === cur.fen ? toBoardArrows([{ kind: 'best', uci: best.uci }]) : undefined}
            side={engineOn ? <EvalBar score={score} orientation={flip ? 'black' : 'white'} /> : undefined}
          />
          <div className="flex gap-2">
            <button className="btn flex-1 px-1" onClick={() => setAt(tree.root)} disabled={atStart} aria-label={t('Primera posición')}><Icon name="first" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => step(-1)} disabled={atStart} aria-label={t('Jugada anterior')}><Icon name="prev" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => step(1)} disabled={atEnd} aria-label={t('Jugada siguiente')}><Icon name="next" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => setAt(continuation(tree, at).at(-1) ?? at)} disabled={atEnd} aria-label={t('Última posición')}><Icon name="last" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => setFlip(!flip)} aria-label={t('Girar el tablero')}><Icon name="refresh" size={20} /></button>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          {engineOn && <EvalPanel fen={cur.fen} onScore={setScore} onBest={setBest} />}
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => showEditor(true)}>
              <Icon name="knight" size={18} /> {t('Colocar piezas')}
            </button>
            <button
              className="btn"
              onClick={() => {
                const fresh = newTree(START)
                setTree(fresh)
                setAt(fresh.root)
              }}
            >
              {t('Reiniciar')}
            </button>
            <button className="btn" aria-pressed={engineOn} onClick={() => setEngineOn(!engineOn)}>
              {engineOn ? t('Apagar motor') : t('Encender motor')}
            </button>
            <ShareMenu
              fen={cur.fen}
              title={t('Análisis')}
              pgn={() => toPgn(tree.nodes[tree.root].fen, line().map((n) => n.uci), { event: t('Análisis'), date: pgnDate(Date.now()) })}
            />
            {tree.nodes[tree.root].children.length > 0 && (
              <button className="btn" onClick={() => setSaving(true)}>
                <Icon name="download" size={18} /> {t('Guardar en mis partidas')}
              </button>
            )}
            {onPlay && !gameStatus(cur.fen).over && (
              <button className="btn btn-primary" onClick={() => onPlay(cur.fen, turnColor(new Chess(cur.fen)))}>
                <Icon name="play" size={18} /> {t('Juega esta posición')}
              </button>
            )}
          </div>
          <ol className="flex max-h-44 flex-wrap content-start items-center gap-x-1 gap-y-0.5 overflow-y-auto rounded-[12px] bg-gray-800 p-2 text-sm" aria-label={t('Jugadas')}>
            {!tree.nodes[tree.root].children.length && <li className="px-1 text-gray-400">{t('Mueve una pieza para empezar.')}</li>}
            {tree.nodes[tree.root].children[0] && renderLine(tree.nodes[tree.root].children[0], false)}
          </ol>
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault()
              const parsed = parsePosition(input)
              setError(!parsed)
              if (!parsed) return
              setTree(parsed)
              setAt(continuation(parsed, parsed.root).at(-1) ?? parsed.root)
              setInput('')
              // El tablero queda arriba: se sube a ver la flecha.
              window.scrollTo({ top: 0 })
            }}
          >
            <textarea className="input w-full font-mono text-sm" rows={3} aria-label={t('Pegar PGN o FEN')} placeholder={t('Pega aquí un PGN o un FEN…')} value={input} onChange={(e) => setInput(e.target.value)} />
            <button className="btn" disabled={!input.trim()}>
              {t('Cargar')}
            </button>
            {error && <p className="text-sm text-coral" role="alert">{t('No se ha podido leer: revisa que sea un PGN o un FEN válido.')}</p>}
          </form>
        </div>
      </div>
      {saving && (
        <Suspense fallback={null}>
          <SaveGame moves={line().map((n) => n.san)} startFen={tree.nodes[tree.root].fen} v960={is960Fen(tree.nodes[tree.root].fen)} onClose={() => setSaving(false)} onSaved={onSaved} />
        </Suspense>
      )}
    </div>
  )
}
