import { useEffect, useMemo, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import { gameTitle, sansOf, type Guide, type ModelGame } from '../../lib/guide'
import { localSan } from '../../lib/openings'
import type { CoachMood } from '../../ui/coachPrefs'
import { GameButton } from '../../ui/game'
import { useHotkeys } from '../../ui/hotkeys'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { CoachSays } from '../../ui/kit'
import { t } from '../../i18n'
import Board from '../board/Board'
import { plyLabel } from './explorerData'
import { HintButton, RunFrame } from './GuideRun'

/*
 * Una partida real, contada: las jugadas pasan solas hasta la siguiente parada, el entrenador dice una frase y, en los
 * momentos clave, la jugada la buscas tú.
 */

/** Pausa entre jugadas; en los tramos largos van más deprisa. */
const pace = (plies: number) => Math.max(160, Math.min(600, 4000 / plies))

export default function ModelGameRun({ guide, game, more, onExit, onDone }: { guide: Guide; game: ModelGame; more?: { title: string; onOpen: () => void }; onExit: () => void; onDone: () => void }) {
  /** `at[i]`: la posición tras i medias jugadas y la jugada que la hizo. */
  const at = useMemo(() => {
    const c = new Chess()
    return [
      { fen: c.fen(), uci: '', san: '' },
      ...sansOf(game.san).map((san) => {
        const m = c.move(san)
        return { fen: c.fen(), uci: m.from + m.to + (m.promotion ?? ''), san: m.san }
      }),
    ]
  }, [game])
  const [ply, setPly] = useState(0)
  /** Parada a la que se va. */
  const [goal, setGoal] = useState(0)
  const [from, setFrom] = useState(0)
  /** Se ha pedido la pista o se ha fallado: se ve la flecha. */
  const [hint, setHint] = useState<'' | 'asked' | 'missed'>('')
  const moving = ply < goal
  useEffect(() => {
    if (ply >= goal) return
    const id = window.setTimeout(() => setPly(ply + 1), pace(goal - from))
    return () => window.clearTimeout(id)
  }, [ply, goal, from])

  const stop = moving ? undefined : game.stops.find((s) => s.at === ply)
  const prev = game.stops.findLast((s) => s.at < ply)
  const end = !moving && ply === at.length - 1
  const ask = !!stop?.ask
  const travel = (to: number) => {
    setHint('')
    setFrom(ply)
    setGoal(to)
  }
  const jump = (to: number) => {
    setHint('')
    setGoal(to)
    setPly(to)
  }
  const next = () => {
    if (moving) return setPly(goal)
    if (end) return onExit()
    travel(game.stops.find((s) => s.at > ply)!.at)
  }
  const arrive = () => {
    juice('correct')
    jump(ply + 1)
  }
  // Se cuenta como vista al llegar al final.
  useEffect(() => {
    if (!end) return
    juice('level')
    onDone()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end])
  useHotkeys({ enter: !ask && next, p: ask && !hint && (() => setHint('asked')) })

  let bubble: { mood: CoachMood; tone?: 'ok' | 'bad' | 'brand'; title: string; text?: string }
  if (moving) bubble = { mood: 'piensa', title: plyLabel(Math.max(0, ply - 1), at[Math.max(1, ply)].san) }
  else if (!stop) bubble = { mood: 'explica', title: gameTitle(game), text: game.lead }
  else if (hint === 'missed') bubble = { mood: 'corrige', tone: 'bad', title: t('En la partida se jugó {move}. Juégala para seguir.', { move: localSan(at[ply + 1].san) }), text: stop.text }
  else bubble = { mood: ask ? 'anima' : end ? 'celebra' : 'explica', tone: ask ? 'brand' : end ? 'ok' : undefined, title: plyLabel(ply - 1, at[ply].san), text: stop.text }

  return (
    <RunFrame
      title={gameTitle(game)}
      chip={
        <p className="text-sm text-gray-400" data-testid="game-where">
          {game.place}, {game.year} · {game.result === '1-0' ? t('Ganan las blancas') : t('Ganan las negras')}
        </p>
      }
      progress={ply / (at.length - 1)}
      onExit={onExit}
      board={
        <Board
          fen={at[ply].fen}
          orientation={guide.color}
          movable={ask ? guide.color : 'none'}
          lastMove={at[ply].uci || undefined}
          arrows={ask && hint === 'asked' ? [at[ply + 1].uci] : undefined}
          redArrows={ask && hint === 'missed' ? [at[ply + 1].uci] : undefined}
          blueArrows={!hint && stop?.arrow ? [stop.arrow] : undefined}
          onMove={(uci) => {
            if (!ask) return
            if (uci === at[ply + 1].uci) return arrive()
            juice('wrong')
            setHint('missed')
          }}
          announce={hint === 'missed' ? t('Incorrecto') : undefined}
        />
      }
    >
      <CoachSays mood={bubble.mood} tone={bubble.tone} title={bubble.title} size={44}>
        {bubble.text && <p>{bubble.text}</p>}
      </CoachSays>
      {!ask && !end && (
        <GameButton icon="bolt" onClick={next}>
          {ply === 0 && !moving ? t('Ver la partida') : t('Seguir')}
        </GameButton>
      )}
      {end && (
        <div className="space-y-3" data-testid="game-done">
          {more ? (
            <GameButton icon="bolt" onClick={more.onOpen}>
              {t('Siguiente: {name}', { name: more.title })}
            </GameButton>
          ) : (
            <GameButton icon="check" onClick={onExit}>
              {t('Volver a la guía')}
            </GameButton>
          )}
          <p className="text-sm text-gray-400">
            {t('Partida real y publicada.')}{' '}
            <a className="font-semibold underline" href={game.source} target="_blank" rel="noreferrer">
              {t('Ver de dónde sale')}
            </a>
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {ask && !hint && <HintButton onClick={() => setHint('asked')} />}
        {!moving && ply > 0 && (
          <button className="btn" onClick={() => jump(prev?.at ?? 0)}>
            <Icon name="back" size={18} /> {t('Atrás')}
          </button>
        )}
      </div>
    </RunFrame>
  )
}
