import { useRef, useState } from 'react'
import { ACHIEVEMENT_AREAS, ACHIEVEMENTS, DIFFICULTIES, progress, seasonAchievement, type Achievement, type AchievementArea, type Difficulty, type GamiStats } from '../../lib/achievements'
import { COACH_FROM } from '../../lib/gameFeats'
import { useGamiState } from './store'
import Notice from '../../ui/Notice'
import { HeroCard, TileGlyph } from '../../ui/kit'
import { GlowBar } from '../../ui/game'
import Icon from '../../ui/Icon'
import { DifficultyBars, Medal } from './medals'
import { AREA_LOOK, DIFFICULTY_LOOK, familyOf, MEDAL_METAL } from './medalLook'
import { locale, t } from '../../i18n'

/** Familias de siempre que cuentan todas tus partidas, y las hazañas, que piden partidas de verdad. */
const ALL_GAMES = new Set(['games', 'accuracy', 'brilliant', 'upset'])
const NO_COACH = new Set(['wins', 'giants', 'coach'])

const num = (n: number) => n.toLocaleString(locale())

/** Lo que falta, en corto: «7 / 10»; en una hazaña, «Aún no». */
const left = (a: Achievement, s: GamiStats) => (a.feat ? t('Aún no') : `${num(Math.min(s[a.stat], a.goal))} / ${num(a.goal)}`)

/** Tu mejor marca en una hazaña que se mide (precisión, rival más fuerte, partida más larga), si la hay. */
function record(a: Achievement, s: GamiStats): string | null {
  const n = s[a.stat]
  if (!a.feat || !n) return null
  if (a.stat === 'bestUpset') return t('+{n} puntos', { n })
  if (a.stat === 'bestGameAccuracy') return `${n} %`
  if (a.stat === 'longestWin') return t('{n} jugadas', { n })
  if (a.stat === 'bestCoachLevel') return t('Nivel {n}', { n })
  return null
}

function note(a: Achievement): string | null {
  const f = familyOf(a)
  if (ALL_GAMES.has(f)) return t('Cuentan todas tus partidas importadas, también las anteriores a Jaque.')
  if (f === 'wins' || f === 'giants') return t('Solo contra personas.')
  if ((a.area === 'games' && !NO_COACH.has(f)) || ['theory', 'endwin', 'endclean'].includes(f)) return t('Contra el entrenador, desde el nivel {n} y sin ayudas.', { n: COACH_FROM })
  if (f === 'finals' || f === 'hardfinals') return t('En Lecciones › Prácticas.')
  return null
}

/** Logros: por dificultad (el metal y las barras) y por área, con lo que falta para cada uno. */
export default function AchievementsPage() {
  const { data: g, error, retry } = useGamiState()
  const [sel, setSel] = useState<Achievement | null>(null)
  const [area, setArea] = useState<AchievementArea>('games')
  const [level, setLevel] = useState<Difficulty | null>(null)
  const detail = useRef<HTMLDivElement>(null)
  if (!g && error) return <Notice title={t('No se pudo cargar tu progreso')} actions={[{ label: t('Reintentar'), onClick: retry, primary: true }]} />
  if (!g) return <p className="text-gray-400">{t('Cargando…')}</p>
  const has = (a: Achievement) => g.unlocked.has(a.id)
  const got = ACHIEVEMENTS.filter(has)
  const near = (list: Achievement[]) => list.filter((a) => !has(a)).sort((a, b) => progress(b, g.stats) - progress(a, g.stats))
  const next = near(ACHIEVEMENTS).slice(0, 3)
  const inLevel = ACHIEVEMENTS.filter((a) => !level || a.difficulty === level)
  const list = inLevel.filter((a) => a.area === area).sort((a, b) => DIFFICULTIES.indexOf(a.difficulty) - DIFFICULTIES.indexOf(b.difficulty))
  const shown = sel ?? near(list)[0] ?? list[0]
  // NEW-013: medallas de temporada (retos semanales), de la más reciente a la más antigua.
  const seasons = [...g.unlocked.keys()]
    .flatMap((id) => seasonAchievement(id) ?? [])
    .sort((a, b) => (g.unlocked.get(b.id) ?? 0) - (g.unlocked.get(a.id) ?? 0))

  const pick = (a: Achievement) => {
    setSel(a)
    // Tras pintarse: la ficha está encima de las medallas.
    requestAnimationFrame(() => detail.current?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }))
  }

  return (
    <div className="space-y-4">
      <HeroCard color="var(--color-strategy)" icon="trophy">
        <h1 className="font-display text-[26px] font-bold leading-tight">{t('Logros')}</h1>
        <p className="mt-1 text-white/80" data-testid="achievements-count">
          <b className="figure text-5xl leading-none text-[#c6f432]">{got.length}</b> <span className="text-lg">/ {ACHIEVEMENTS.length}</span>
        </p>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-[#c6f432]" style={{ width: `${(got.length / ACHIEVEMENTS.length) * 100}%` }} />
        </div>
        {next.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-white/80">{t('Casi lo tienes')}</p>
            <div className="grid grid-cols-3 gap-2">
              {next.map((a) => (
                <button
                  key={a.id}
                  className="flex flex-col items-center gap-1.5 rounded-[14px] bg-white/10 p-2.5 text-center hover:bg-white/15"
                  onClick={() => {
                    setArea(a.area)
                    setLevel(null)
                    pick(a)
                  }}
                >
                  <Medal a={a} p={progress(a, g.stats)} size={52} />
                  <span className="line-clamp-2 text-xs font-semibold leading-tight">{a.name}</span>
                  <span className="mt-auto text-xs text-white/85 tabular-nums">{left(a, g.stats)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </HeroCard>

      <div className="grid grid-cols-4 gap-2" role="group" aria-label={t('Dificultad')}>
        {DIFFICULTIES.map((d) => {
          const all = ACHIEVEMENTS.filter((a) => a.difficulty === d)
          const on = level === d
          return (
            <button
              key={d}
              aria-pressed={on}
              className={`card flex min-h-11 flex-col items-center gap-1 !p-2 ${on ? 'ring-2 ring-brand' : ''}`}
              onClick={() => {
                setLevel(on ? null : d)
                setSel(null)
              }}
            >
              <span className={`grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br text-[#14121f] ${MEDAL_METAL[DIFFICULTY_LOOK[d].metal]}`} aria-hidden="true">
                <DifficultyBars level={d} />
              </span>
              <span className="text-xs font-bold">{t(DIFFICULTY_LOOK[d].name)}</span>
              <span className="text-xs text-gray-400 tabular-nums">
                {all.filter(has).length}/{all.length}
              </span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-4 gap-2" role="tablist" aria-label={t('Logros')}>
        {ACHIEVEMENT_AREAS.map((x) => {
          const all = inLevel.filter((a) => a.area === x)
          const look = AREA_LOOK[x]
          const on = area === x
          return (
            <button
              key={x}
              role="tab"
              aria-selected={on}
              className={`flex min-w-0 flex-col items-center gap-0.5 rounded-[14px] px-0.5 py-2 ${on ? 'ring-2 ring-brand' : ''}`}
              style={{ background: `color-mix(in oklab, ${look.color} ${on ? 24 : 12}%, transparent)`, color: look.color }}
              onClick={() => {
                setArea(x)
                setSel(null)
              }}
            >
              <span aria-hidden="true">
                <TileGlyph icon={look.icon} color={look.color} size={40} />
              </span>
              <span className="max-w-full truncate text-xs font-bold text-gray-100">{t(look.name)}</span>
              <span className="text-xs text-gray-300 tabular-nums">
                {all.filter(has).length}/{all.length}
              </span>
            </button>
          )
        })}
      </div>

      {shown && (
        <div ref={detail} className="card flex items-center gap-4 animate-rise" aria-live="polite" key={shown.id} data-testid="achievement-detail">
          <Medal a={shown} at={g.unlocked.get(shown.id)} p={progress(shown, g.stats)} size={72} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl font-bold leading-tight">{shown.name}</p>
            <p className="text-gray-300">{shown.description}</p>
            {!shown.id.startsWith('season:') && (
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-gray-300">
                <DifficultyBars level={shown.difficulty} /> <span aria-hidden="true">{t(DIFFICULTY_LOOK[shown.difficulty].name)}</span>
              </p>
            )}
            {!has(shown) && !shown.feat && (
              <div className="mt-2">
                <GlowBar value={progress(shown, g.stats)} color="var(--color-brand)" label={shown.name} />
              </div>
            )}
            <p className="mt-1 text-sm text-gray-400 tabular-nums">
              {has(shown)
                ? t('Conseguido el {date}', { date: new Date(g.unlocked.get(shown.id)!).toLocaleDateString(locale()) })
                : record(shown, g.stats)
                  ? t('Aún no. Tu récord: {record}', { record: record(shown, g.stats)! })
                  : left(shown, g.stats)}
            </p>
            {!has(shown) && note(shown) && <p className="text-xs text-gray-400">{note(shown)}</p>}
          </div>
        </div>
      )}

      <section className="card" aria-label={t(AREA_LOOK[area].name)} data-testid="achievement-grid">
        {list.length === 0 && <p className="py-4 text-center text-sm text-gray-400">{t('Ninguno de esta dificultad aquí.')}</p>}
        <div className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-5 lg:grid-cols-6">
          {list.map((a) => (
            <button
              key={a.id}
              className={`flex min-w-0 flex-col items-center gap-1 rounded-[16px] p-1 text-center transition-transform active:scale-95 ${shown?.id === a.id ? 'ring-2 ring-brand' : ''}`}
              onClick={() => pick(a)}
              aria-label={`${a.name}${has(a) ? ` (${t('conseguido')})` : ''}`}
            >
              <Medal a={a} at={g.unlocked.get(a.id)} p={progress(a, g.stats)} size={60} />
              <DifficultyBars level={a.difficulty} className={has(a) ? 'text-gray-100' : 'text-gray-400'} />
              <span className={`line-clamp-2 text-xs font-bold leading-tight ${has(a) ? 'text-gray-100' : 'text-gray-300'}`}>{a.name}</span>
              <span className="mt-auto text-xs text-gray-400 tabular-nums">{has(a) ? <Icon name="check" size={16} className="text-ok" /> : left(a, g.stats)}</span>
            </button>
          ))}
        </div>
      </section>

      {area === 'habit' && seasons.length > 0 && (
        <section className="card" data-testid="season-medals">
          <h2 className="mb-3 flex items-center justify-between text-base">
            {t('Temporada')} <span className="text-sm text-gray-400 tabular-nums">{seasons.length}</span>
          </h2>
          <div className="flex flex-wrap items-start gap-3">
            {seasons.map((a) => (
              <button key={a.id} className={`rounded-[16px] p-0.5 transition-transform active:scale-95 ${shown?.id === a.id ? 'ring-2 ring-brand' : ''}`} onClick={() => pick(a)} aria-label={a.name}>
                <Medal a={a} at={g.unlocked.get(a.id)} size={56} />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
