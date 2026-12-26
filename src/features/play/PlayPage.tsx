import { useEffect, useState } from 'react'
import { ScreenTitle } from '../../ui/game'
import { Chess } from '../../lib/chessjs'
import { BOTS, botFor, humanBot, maiaRating, ownGame, type BotProfile } from '../../lib/bot'
import type { MaiaWeights } from '../../lib/maia/weights'
import { loadMaia } from './maiaModel'
import type { Color } from '../../lib/chess'
import { db } from '../../lib/db'
import { runAnalysis } from '../review/analysisQueue'
import { CoachSays, GlyphTile } from '../../ui/kit'
import KingChip from '../../ui/KingChip'
import Icon, { type IconName } from '../../ui/Icon'
import { random960 } from '../../lib/start960'
import { sameSpec, specName, type Clock, type GameSpec } from '../../lib/pace'
import { ClockPicker, VariantPicker } from './SpecPicker'
import BotGame, { type Aids, type ClockState, type GameResult } from './BotGame'
import { botLook } from './botLook'
import { t } from '../../i18n'

const START = new Chess().fen()
const SETUP_KEY = 'jaque:play-setup'
const CURRENT_KEY = 'jaque:play-current'

type ColorChoice = Color | 'random'

interface Setup {
  level: number
  /** NEW-014: rival «humano» (Maia) en vez del rival «entrenador». */
  human?: boolean
  color: ColorChoice
  aids: Aids
  /** Sin valor: sin reloj. */
  clock?: Clock
  v960?: boolean
}

/** Partida a medias (se retoma al volver a «Jugar»). */
interface Current {
  id: string
  level: number
  human?: boolean
  color: Color
  aids: Aids
  moves: string[]
  practice: boolean
  clock?: Clock
  time?: ClockState
  /** Partida de 960: su posición inicial. */
  startFen?: string
  /** Como en el torneo: tampoco se ve la barra de ventaja. */
  strict?: boolean
}
const specOf = (c: Current): GameSpec => ({ clock: c.clock, v960: !!c.startFen })

function readJson(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** Partida nueva: sortea el color y, en 960, la posición. */
function newGame(s: Setup): Current {
  const color: Color = s.color === 'random' ? (Math.random() < 0.5 ? 'white' : 'black') : s.color
  return { id: newId(), level: s.level, human: !!s.human && !s.v960, color, aids: s.aids, moves: [], practice: false, clock: s.clock, startFen: s.v960 ? random960().fen : undefined }
}

/** «Jugar» (NEW-001): partida completa contra un rival del entrenador, con ayudas opcionales. */
export default function PlayPage({ level, ask = {}, onOpenGame }: { level: number; /** La partida que pide un torneo. */ ask?: GameSpec; onOpenGame: (gameId: string) => void }) {
  const asked = !!ask.clock || !!ask.v960
  const [setup, setSetup] = useState<Setup>(() => {
    const own = (readJson(SETUP_KEY) as Setup | null) ?? { level, color: 'random', aids: { warn: true, hint: true, undo: true } }
    // Para un torneo: su reloj y su modalidad, y sin ayudas. No cambia lo que tengas elegido para otros días.
    return asked ? { ...own, ...ask, aids: { warn: false, hint: false, undo: false } } : own
  })
  const [current, setCurrent] = useState<Current | null>(() => readJson(CURRENT_KEY) as Current | null)
  /** Hay a medias una partida que no es la que pide el torneo: se elige cuál. */
  const [other, setOther] = useState(() => asked && !!current && !sameSpec(specOf(current), ask))
  const [saved, setSaved] = useState<string | null>(null)
  /** Red del rival humano por nivel: net null = no disponible (juega el rival «entrenador»). */
  const [loadedMaia, setLoadedMaia] = useState<{ level: number; net: MaiaWeights | null } | null>(null)
  const wantsHuman = !!current?.human
  const humanLevel = current?.level ?? 0
  /** undefined = cargando la red del nivel de la partida. */
  const maia = loadedMaia?.level === humanLevel ? loadedMaia.net : undefined

  useEffect(() => {
    if (!wantsHuman) return
    let live = true
    loadMaia(humanLevel).then(
      (net) => live && setLoadedMaia({ level: humanLevel, net }),
      () => live && setLoadedMaia({ level: humanLevel, net: null }),
    )
    return () => {
      live = false
    }
  }, [wantsHuman, humanLevel])

  /** `strict`: como en el torneo; no se guarda como tu elección de siempre. */
  function start(s: Setup = setup, strict = asked) {
    if (!strict) localStorage.setItem(SETUP_KEY, JSON.stringify(s))
    const c = { ...newGame(s), strict }
    localStorage.setItem(CURRENT_KEY, JSON.stringify(c))
    setSaved(null)
    setCurrent(c)
  }

  async function finish(c: Current, r: GameResult) {
    localStorage.removeItem(CURRENT_KEY)
    // Una partida sin jugadas tuyas no se guarda (rendirse nada más empezar).
    if (!r.moves.length) return
    const bot = c.human && loadedMaia?.net && loadedMaia.level === c.level ? humanBot(c.level) : botFor(c.level)
    const game = ownGame({
      id: c.id,
      moves: r.moves,
      userColor: c.color,
      bot,
      botName: botLook(c.level).name,
      userName: t('Tú'),
      outcome: r.outcome,
      termination: r.termination,
      practice: r.practice,
      playedAt: Date.now(),
      clock: c.clock,
      clocks: r.clocks,
      startFen: c.startFen,
    })
    await db.games.put(game)
    setSaved(game.id)
    void runAnalysis([game.id])
  }

  if (current && other)
    return (
      <div className="card mx-auto max-w-md space-y-4">
        <CoachSays mood="pista">
          <p>{t('Tienes otra partida a medias. ¿Cuál jugamos?')}</p>
        </CoachSays>
        <button
          className="btn btn-primary min-h-12 w-full rounded-full"
          onClick={() => {
            localStorage.removeItem(CURRENT_KEY)
            setCurrent(null)
            setOther(false)
          }}
        >
          {t('La del torneo')} ({specName(ask)})
        </button>
        <button className="btn min-h-12 w-full rounded-full" onClick={() => setOther(false)}>
          {t('Seguir la que tenía')}
        </button>
      </div>
    )

  if (current) {
    if (current.human && maia === undefined) return <MaiaLoading level={current.level} />
    const human = !!current.human && !!maia
    const bot = human ? humanBot(current.level) : botFor(current.level)
    return (
      <div className="space-y-3">
        {current.human && !maia && (
          <CoachSays mood="explica" tone="bad">
            <p>{t('No se pudo descargar el rival humano: juegas contra el entrenador.')}</p>
          </CoachSays>
        )}
        <BotGame
          key={current.id}
          startFen={current.startFen ?? START}
          clock={current.clock}
          initialTime={current.time}
          evalBar={!current.strict}
          color={current.color}
          bot={bot}
          maia={human ? maia : null}
          botSub={human ? t('Humano · {rating}', { rating: maiaRating(current.level) }) : undefined}
          aids={current.aids}
          initialMoves={current.moves}
          initialPractice={current.practice}
          onProgress={(moves, practice, time) => {
            if (localStorage.getItem(CURRENT_KEY)) localStorage.setItem(CURRENT_KEY, JSON.stringify({ ...current, moves, practice, time }))
          }}
          onEnd={(r) => void finish(current, r)}
          endActions={(r) => (
            <div className="grid gap-2">
              {saved && (
                <button className="btn btn-primary min-h-12 rounded-full text-base" onClick={() => onOpenGame(saved)}>
                  <Icon name="analysis" size={20} /> {t('Ver análisis')}
                </button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button className={`btn min-h-12 rounded-full ${saved ? '' : 'btn-primary'}`} onClick={() => start({ ...setup, level: current.level, human: current.human, aids: current.aids, ...specOf(current) }, current.strict)}>
                  <Icon name="refresh" size={18} /> {t('Revancha')}
                </button>
                <button className="btn min-h-12 rounded-full" onClick={() => setCurrent(null)}>
                  <Icon name="sliders" size={18} /> {t('Cambiar rival')}
                </button>
              </div>
              {r.practice && <p className="text-center text-xs text-gray-400">{t('Con ayudas: no cuenta para tu nivel.')}</p>}
            </div>
          )}
        />
      </div>
    )
  }

  return <Setup setup={setup} userLevel={level} asked={asked ? ask : undefined} onChange={setSetup} onStart={(s) => start(s)} />
}

function Setup({ setup, userLevel, asked, onChange, onStart }: { setup: Setup; userLevel: number; asked?: GameSpec; onChange: (s: Setup) => void; onStart: (s: Setup) => void }) {
  const bot = botLook(setup.level)
  /** El reloj escrito a mano no vale: no se puede empezar. */
  const [badClock, setBadClock] = useState(false)
  const human = !!setup.human && !setup.v960
  const toggle = (k: keyof Aids) => onChange({ ...setup, aids: { ...setup.aids, [k]: !setup.aids[k] } })
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <ScreenTitle icon="knight" color="var(--color-gold)" title={t('Jugar')} />

      <CoachSays mood="anima">
        <p>{asked ? t('Como en tu torneo: {what} y sin ayudas.', { what: specName(asked) }) : t('Juega una partida entera. Al acabar, la analizamos juntos.')}</p>
      </CoachSays>

      <section aria-labelledby="rival-h" className="space-y-2" data-tour="play-rival">
        <h2 id="rival-h" className="text-sm font-bold uppercase tracking-wide text-gray-400">{t('Rival')}</h2>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2" role="radiogroup" aria-labelledby="rival-h">
          {BOTS.map((b) => (
            <BotCard key={b.level} bot={b} on={b.level === setup.level} mine={b.level === userLevel} onPick={() => onChange({ ...setup, level: b.level })} />
          ))}
        </div>
        <p className="text-center text-sm text-gray-300">
          <b style={{ color: bot.color }}>{bot.name}</b> · {human ? t('Juega como una persona de {rating}', { rating: maiaRating(setup.level) }) : bot.trait}
        </p>
      </section>

      <section className="space-y-2" data-tour="play-spec">
        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-400">{t('Partida')}</h2>
        <VariantPicker label={t('Modalidad')} v960={!!setup.v960} onChange={(v960) => onChange({ ...setup, v960 })} />
        {setup.v960 && <p className="text-center text-sm text-gray-300">{t('Cada partida, una posición distinta. Para enrocar, lleva el rey a su torre.')}</p>}
        <ClockPicker
          label={t('Reloj')}
          none={t('Sin reloj')}
          clock={setup.clock}
          onChange={(clock) => {
            setBadClock(clock === null)
            if (clock !== null) onChange({ ...setup, clock })
          }}
        />
      </section>

      {!setup.v960 && <section aria-labelledby="style-h" className="space-y-2" data-tour="play-style">
        <h2 id="style-h" className="text-sm font-bold uppercase tracking-wide text-gray-400">{t('Estilo')}</h2>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="style-h">
          {([false, true] as const).map((h) => (
            <button
              key={String(h)}
              role="radio"
              aria-checked={!!setup.human === h}
              className={`flex min-h-16 items-center justify-center gap-2.5 rounded-[14px] border-2 bg-gray-800 px-2 font-bold ${!!setup.human === h ? 'border-brand' : 'border-gray-700'}`}
              onClick={() => onChange({ ...setup, human: h })}
            >
              <GlyphTile icon={h ? 'account' : 'target'} color={h ? 'var(--color-endgames)' : 'var(--color-brand)'} size={34} />
              <span className="text-left leading-tight">
                <span className="block text-sm">{h ? t('Humano') : t('Entrenador')}</span>
                <span className="block text-xs font-semibold text-gray-400">{h ? t('Errores de persona') : t('Errores medidos')}</span>
              </span>
            </button>
          ))}
        </div>
      </section>}

      <section aria-labelledby="color-h" className="space-y-2">
        <h2 id="color-h" className="text-sm font-bold uppercase tracking-wide text-gray-400">{t('Juegas con')}</h2>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="color-h">
          {(['white', 'random', 'black'] as const).map((c) => (
            <button
              key={c}
              role="radio"
              aria-checked={setup.color === c}
              className={`flex min-h-14 items-center justify-center gap-2 rounded-[14px] border-2 bg-gray-800 px-2 font-bold ${setup.color === c ? 'border-brand' : 'border-gray-700'}`}
              onClick={() => onChange({ ...setup, color: c })}
            >
              {c === 'random' ? (
                <span className="grid h-8 w-8 place-items-center rounded-[9px] border-2 border-gray-500 bg-gradient-to-br from-[#e9eaf1] from-50% to-[#3d4256] to-50% font-black text-brand" aria-hidden="true">
                  ?
                </span>
              ) : (
                <KingChip color={c} />
              )}
              <span className="text-sm">{c === 'white' ? t('Blancas') : c === 'black' ? t('Negras') : t('Al azar')}</span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="aids-h" className="space-y-2" data-tour="play-aids">
        <h2 id="aids-h" className="text-sm font-bold uppercase tracking-wide text-gray-400">{t('Ayudas')}</h2>
        <div className="grid grid-cols-3 gap-2">
          <AidToggle icon="eye" label={t('Aviso de peligro')} on={setup.aids.warn} onClick={() => toggle('warn')} />
          <AidToggle icon="bulb" label={t('Pista')} on={setup.aids.hint} onClick={() => toggle('hint')} />
          <AidToggle icon="back" label={t('Deshacer')} on={setup.aids.undo} onClick={() => toggle('undo')} />
        </div>
      </section>

      <button className="btn btn-primary min-h-14 w-full rounded-full text-lg" disabled={badClock} onClick={() => onStart(setup)}>
        <Icon name="play" size={22} /> {t('¡A jugar!')}
      </button>
    </div>
  )
}

/** Mientras se descarga (la primera vez, ≈1,3 MB) o se lee la red del rival humano. */
function MaiaLoading({ level }: { level: number }) {
  const look = botLook(level)
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-10 text-center" role="status">
      <div className="animate-pulse">
        <GlyphTile icon="account" color={look.color} size={72} />
      </div>
      <p className="font-display text-lg font-bold">{t('{name} se sienta a jugar…', { name: look.name })}</p>
      <p className="text-sm text-gray-400">{t('Humano · {rating}', { rating: maiaRating(level) })}</p>
    </div>
  )
}

function BotCard({ bot, on, mine, onPick }: { bot: BotProfile; on: boolean; mine: boolean; onPick: () => void }) {
  const look = botLook(bot.level)
  return (
    <button
      role="radio"
      aria-checked={on}
      aria-label={`${look.name}, ${t('Nivel {id}', { id: bot.level })}${mine ? `, ${t('tu nivel')}` : ''}`}
      className={`relative flex flex-col items-center gap-1.5 rounded-[18px] border-2 bg-gray-800 px-1 pb-2 pt-3 transition-transform active:scale-[0.97] ${on ? 'animate-pop' : 'border-gray-700'}`}
      style={on ? { borderColor: look.color, boxShadow: `0 3px 0 ${look.color}` } : undefined}
      onClick={onPick}
    >
      {mine && <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-1.5 text-xs leading-4 sm:px-2 font-black uppercase text-on-brand">{t('Tu nivel')}</span>}
      <GlyphTile icon={look.icon} color={look.color} size={40} />
      <span className="max-w-full truncate font-display text-sm font-bold leading-none sm:text-base">{look.name}</span>
      <span className="text-xs font-semibold text-gray-400">N{bot.level}</span>
    </button>
  )
}

function AidToggle({ icon, label, on, onClick }: { icon: IconName; label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      aria-pressed={on}
      className={`flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-[14px] border-2 px-1 text-xs font-bold ${on ? 'border-brand bg-brand-soft text-gray-50' : 'border-gray-700 bg-gray-800 text-gray-400'}`}
      onClick={onClick}
    >
      <Icon name={icon} size={24} />
      {label}
    </button>
  )
}
