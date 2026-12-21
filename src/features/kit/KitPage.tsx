import { useRef, useState, type ReactNode } from 'react'
import { CollectTile, ComboBadge, Chest, GameButton, GlowBar, HealthBar, LevelBadge, MemoryMeter, RescueTag, StarBadge, XpCounter } from '../../ui/game'
import { itemById, itemsOf } from '../../lib/collection'
import { TIERS } from '../../lib/playerLevel'
import { ItemArt } from '../collection/look'
import RichIcon from '../../ui/RichIcon'
import { RICH_NAMES } from '../../ui/art/names'
import Coach from '../../ui/Coach'
import { COACHES, type CoachMood } from '../../ui/coachPrefs'
import ThemePicker from '../../ui/ThemePicker'
import { confetti, flyXp, juice, type JuiceEvent } from '../../ui/juice'
import Board from '../board/Board'
import EvalBar from '../../ui/EvalBar'
import type { Score } from '../../lib/review'
import { t } from '../../i18n'
import { MissionStrip } from '../gamification/SessionEnd'

const MOODS: CoachMood[] = ['explica', 'piensa', 'acierto', 'corrige', 'pista', 'celebra', 'anima']
const PILLARS = ['var(--color-tactics)', 'var(--color-endgames)', 'var(--color-strategy)', 'var(--color-calc)', 'var(--color-middlegame)', 'var(--color-openings)', 'var(--color-flame)', 'var(--color-gold)']
const EVENTS: JuiceEvent[] = ['tap', 'correct', 'wrong', 'combo', 'xp', 'star', 'level', 'chest']

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card space-y-3">
      <h2 className="text-lg">{title}</h2>
      {children}
    </section>
  )
}

/**
 * Muestra interna del sistema de diseño (`?v=kit`): temas, iconos ricos, botones, entrenador en su marco y el kit de
 * juego con el motor de feedback. Sirve para revisar los dos temas de un vistazo; no tiene enlace en la navegación.
 */
export default function KitPage() {
  const [xp, setXp] = useState(120)
  const [progress, setProgress] = useState(0.35)
  const [stars, setStars] = useState(3)
  const [starKey, setStarKey] = useState(0)
  const [combo, setCombo] = useState(0)
  const [chestOpen, setChestOpen] = useState(false)
  const comboRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-16">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{t('Kit de juego')}</h1>
        <span className="card flex items-center gap-2 !p-2 !px-3">
          <XpCounter value={xp} target />
        </span>
      </header>

      <Block title={t('Tema')}>
        <ThemePicker />
      </Block>

      <Block title={t('Botones')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <GameButton icon="bolt" onClick={() => setXp((x) => x + 10)}>
            {t('Seguir')}
          </GameButton>
          <GameButton icon="repeat" variant="ghost">
            {t('Repasar')}
          </GameButton>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary">{t('Primario')}</button>
          <button className="btn">{t('Normal')}</button>
          <button className="btn btn-ghost">{t('Fantasma')}</button>
          <button className="chip" aria-pressed="true">
            {t('Chip')}
          </button>
          <button className="chip">{t('Chip')}</button>
        </div>
      </Block>

      <Block title={t('Iconos detallados')}>
        <div className="flex flex-wrap gap-3">
          {RICH_NAMES.map((n, i) => (
            <span key={n} className="grid w-14 place-items-center gap-1 text-[11px] text-gray-400">
              <RichIcon name={n} color={PILLARS[i % PILLARS.length]} size={40} />
              {n}
            </span>
          ))}
        </div>
      </Block>

      <Block title={t('Entrenador')}>
        <div className="flex flex-wrap gap-3">
          {MOODS.map((m) => (
            <span key={m} className="grid place-items-center gap-1 text-xs text-gray-400">
              <Coach mood={m} size={64} />
              {m}
            </span>
          ))}
        </div>
        <div className="flex gap-3">
          {COACHES.map((c) => (
            <Coach key={c} who={c} mood="explica" size={56} />
          ))}
        </div>
      </Block>

      <Block title={t('Progreso y XP')}>
        <GlowBar value={progress} label={t('Progreso')} />
        <GlowBar value={0.8} color="var(--color-tactics)" label={t('Progreso')} />
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={() => setProgress((p) => (p >= 1 ? 0 : Math.min(1, p + 0.2)))}>
            {t('Avanzar')}
          </button>
          <button
            className="btn"
            onClick={(e) => {
              flyXp(e.currentTarget, 15)
              setTimeout(() => setXp((x) => x + 15), 900)
            }}
          >
            {t('+15 XP vuela a la cabecera')}
          </button>
        </div>
      </Block>

      <Block title={t('Estrellas y cofre')}>
        <div className="flex flex-wrap items-end gap-8">
          <div className="space-y-2">
            <StarBadge key={starKey} stars={stars} />
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((n) => (
                <button
                  key={n}
                  className="chip"
                  aria-pressed={stars === n}
                  onClick={() => {
                    setStars(n)
                    setStarKey((k) => k + 1)
                    if (n) juice('star')
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2 text-center">
            <Chest open={chestOpen} onOpen={() => setChestOpen(true)} contents={<span className="inline-flex items-center gap-1">+50 XP · 1 <RichIcon name="snow" color="var(--color-sky)" size={18} /></span>} />
            <button className="btn btn-ghost text-sm" onClick={() => setChestOpen(false)}>
              {t('Cerrar otra vez')}
            </button>
          </div>
        </div>
      </Block>

      <Block title={t('Misiones de hoy')}>
        {/* Diversión F5: anillos de misión (en la pantalla de fin y en Inicio). La pantalla de fin se ve al acabar un bloque de puzzles. */}
        <MissionStrip
          fresh={['combo']}
          missions={[
            { kind: 'puzzles', total: 5, done: 3, complete: false, claimed: false },
            { kind: 'combo', total: 5, done: 5, complete: true, claimed: true },
            { kind: 'goal', total: 1, done: 0, complete: false, claimed: false },
          ]}
        />
      </Block>

      <Block title={t('Memoria')}>
        {/* Diversión F6: medidor de memoria (Inicio y mapa), salud por área y etiqueta de rescate. */}
        <div className="flex flex-wrap items-center gap-4">
          <MemoryMeter value={0.94} size={96} />
          <MemoryMeter value={0.72} size={96} />
          <MemoryMeter value={0.4} size={96} />
          <RescueTag />
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <HealthBar value={0.95} color="var(--color-calc)" icon="map" label={t('Lecciones')} />
          <HealthBar value={0.7} color="var(--color-openings)" icon="knight" label={t('Aperturas')} due={4} />
          <HealthBar value={0.35} color="var(--color-tactics)" icon="target" label={t('Tus errores')} due={9} />
        </div>
      </Block>

      <Block title={t('Nivel y vitrina')}>
        {/* Diversión F7: emblema por tramo, marcos desbloqueables y fichas de la vitrina. */}
        <div className="flex flex-wrap items-end gap-4">
          {TIERS.map((tr, i) => (
            <LevelBadge key={tr.id} level={tr.from} glyph={tr.glyph} color={tr.color} frame={itemsOf('frame')[i % 6].value} size={64} />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          <CollectTile name={t('Mármol')} locked={false} on>
            <ItemArt item={itemById('board:marble')!} />
          </CollectTile>
          <CollectTile name={t('Neón')} locked={false} fresh>
            <ItemArt item={itemById('pieces:neon')!} />
          </CollectTile>
          <CollectTile name={t('Corona')} locked need={t('Nivel {n}', { n: 12 })} progress={0.6}>
            <ItemArt item={itemById('coach:crown')!} />
          </CollectTile>
          <CollectTile name={t('Diamante')} locked={false}>
            <ItemArt item={itemById('frame:diamond')!} level={14} />
          </CollectTile>
        </div>
      </Block>

      <Block title={t('Combo y feedback')}>
        <div ref={comboRef} className="flex min-h-9 items-center gap-3">
          <span className="font-bold">{t('Aciertos seguidos')}</span>
          <ComboBadge combo={combo} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="btn btn-primary"
            onClick={() => {
              const n = combo + 1
              setCombo(n)
              juice(n >= 2 ? 'combo' : 'correct', { el: boardRef.current, combo: n })
            }}
          >
            {t('Acierto')}
          </button>
          <button
            className="btn"
            onClick={() => {
              setCombo(0)
              juice('wrong', { el: boardRef.current })
            }}
          >
            {t('Fallo')}
          </button>
          <button className="btn" onClick={() => void confetti('big')}>
            {t('Confeti')}
          </button>
        </div>
        <div ref={boardRef} className="max-w-[240px]">
          <Board fen="6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1" arrows={['a1a8']} />
        </div>
        <div className="flex flex-wrap gap-2">
          {EVENTS.map((e) => (
            <button key={e} className="chip" onClick={(ev) => juice(e, { el: ev.currentTarget, combo: 4 })}>
              {e}
            </button>
          ))}
        </div>
      </Block>

      <EvalBlock />
    </div>
  )
}

const EVALS: Score[] = [{ cp: 30 }, { cp: 180 }, { cp: -260 }, { mate: 3 }, { mate: -2 }, { cp: 0 }]

/** Barra de ventaja junto al tablero (F8): cambia de evaluación y de lado para ver la transición. */
function EvalBlock() {
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  return (
    <Block title={t('Barra de ventaja')}>
      <div className="max-w-[260px]">
        <Board fen="r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3" orientation={flip ? 'black' : 'white'} side={<EvalBar score={EVALS[i]} orientation={flip ? 'black' : 'white'} />} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => setI((i + 1) % EVALS.length)}>
          {t('Otra evaluación')}
        </button>
        <button className="btn" onClick={() => setFlip(!flip)}>
          {t('Girar el tablero')}
        </button>
      </div>
    </Block>
  )
}
