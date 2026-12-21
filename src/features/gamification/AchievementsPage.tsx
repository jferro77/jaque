import { useState } from 'react'
import { ACHIEVEMENTS, progress, seasonAchievement, type Achievement } from '../../lib/achievements'
import { useGamiState } from './store'
import Notice from '../../ui/Notice'
import { HeroCard, TileGlyph } from '../../ui/kit'
import { Medal } from './medals'
import { FAMILY_LOOK, familyOf } from './medalLook'
import { locale, t } from '../../i18n'

const FAMILY: Record<string, string> = {
  streak: t('Racha'),
  xp: t('Experiencia'),
  puzzles: t('Puzzles'),
  lessons: t('Lecciones'),
  daily: t('Puzzle del día'),
  goal: t('Objetivo diario'),
  openings: t('Aperturas'),
  mistakes: t('Errores corregidos'),
  rush: t('Contrarreloj'),
  survival: t('Supervivencia'),
  nofail: t('Sin fallos'),
  rating: t('Rating'),
  games: t('Partidas analizadas'),
  accuracy: t('Precisión'),
  brilliant: t('Brillantes'),
  upset: t('Gigantes'),
  season: t('Temporada'),
}

/** Familias que salen de tus partidas importadas. */
const FROM_GAMES = new Set(['games', 'accuracy', 'brilliant', 'upset'])

/** Logros de una sola partida (una hazaña): se consiguen o no, sin «porcentaje». */
const isFeat = (a: Achievement) => a.stat === 'bestUpset' || a.stat === 'bestGameAccuracy'
const ratio = (a: Achievement, stats: Parameters<typeof progress>[1]) => (isFeat(a) && stats[a.stat] < a.goal ? 0 : progress(a, stats))

/** Lo que distingue a cada medalla de su familia (7 días, 30 días…). */
const shortGoal = (a: Achievement) => (a.goal >= 1000 ? `${a.goal / 1000}k` : String(a.goal))

/** Logros: colección de medallas por familia, con el progreso hacia la siguiente. */
export default function AchievementsPage() {
  const { data: g, error, retry } = useGamiState()
  const [sel, setSel] = useState<Achievement | null>(null)
  if (!g && error) return <Notice title={t('No se pudo cargar tu progreso')} actions={[{ label: t('Reintentar'), onClick: retry, primary: true }]} />
  if (!g) return <p className="text-gray-400">{t('Cargando…')}</p>
  const got = ACHIEVEMENTS.filter((a) => g.unlocked.has(a.id))
  const families = [...new Set(ACHIEVEMENTS.map(familyOf))]
  const recent = [...got].sort((a, b) => (g.unlocked.get(b.id) ?? 0) - (g.unlocked.get(a.id) ?? 0)).slice(0, 3)
  const next = ACHIEVEMENTS.filter((a) => !g.unlocked.has(a.id))
    .map((a) => ({ a, p: ratio(a, g.stats) }))
    .sort((x, y) => y.p - x.p)
    .slice(0, 3)
  const shown = sel ?? next[0]?.a ?? recent[0]
  // NEW-013: medallas de temporada (retos semanales), de la más reciente a la más antigua.
  const seasons = [...g.unlocked.keys()]
    .flatMap((id) => seasonAchievement(id) ?? [])
    .sort((a, b) => (g.unlocked.get(b.id) ?? 0) - (g.unlocked.get(a.id) ?? 0))

  return (
    <div className="space-y-6">
      <HeroCard color="var(--color-strategy)" icon="trophy">
        <h1 className="font-display text-[26px] font-bold leading-tight">{t('Logros')}</h1>
        <p className="mt-1 text-white/80">
          <b className="figure text-5xl leading-none text-[#c6f432]">{got.length}</b> <span className="text-lg">/ {ACHIEVEMENTS.length}</span>
        </p>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-[#c6f432]" style={{ width: `${(got.length / ACHIEVEMENTS.length) * 100}%` }} />
        </div>
        {next.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-white/80">{t('Casi lo tienes')}</p>
            <div className="grid grid-cols-3 gap-2">
              {next.map(({ a, p }) => (
                <button key={a.id} className="flex flex-col items-center gap-1.5 rounded-[14px] bg-white/10 p-2.5 text-center hover:bg-white/15" onClick={() => setSel(a)}>
                  <Medal a={a} p={p} size={52} />
                  <span className="line-clamp-2 text-xs font-semibold leading-tight">{a.name}</span>
                  <span className="text-xs text-white/85 tabular-nums">{isFeat(a) ? t('Aún no') : `${Math.round(p * 100)} %`}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </HeroCard>

      {shown && (
        <div className="card flex items-center gap-4 animate-rise" aria-live="polite" key={shown.id}>
          <Medal a={shown} at={g.unlocked.get(shown.id)} p={ratio(shown, g.stats)} size={72} />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{FAMILY[familyOf(shown)]}</p>
            <p className="font-display text-xl font-bold">{shown.name}</p>
            <p className="text-gray-300">{shown.description}</p>
            {FROM_GAMES.has(familyOf(shown)) && <p className="text-xs text-gray-400">{t('Cuentan todas tus partidas importadas, también las anteriores a Jaque.')}</p>}
            <p className="mt-1 text-sm text-gray-400">
              {g.unlocked.get(shown.id)
                ? t('Conseguido el {date}', { date: new Date(g.unlocked.get(shown.id)!).toLocaleDateString(locale()) })
                : isFeat(shown)
                  ? g.stats[shown.stat] > 0
                    ? t('Aún no. Tu récord: {record}', { record: shown.stat === 'bestUpset' ? t('+{n} puntos', { n: g.stats[shown.stat] }) : `${g.stats[shown.stat]} %` })
                    : t('Aún no')
                  : `${Math.min(g.stats[shown.stat], shown.goal).toLocaleString(locale())} / ${shown.goal.toLocaleString(locale())}`}
            </p>
          </div>
        </div>
      )}

      {seasons.length > 0 && (
        <section className="card" data-testid="season-medals">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-[30%]" style={{ color: FAMILY_LOOK.season.color, background: `color-mix(in oklab, ${FAMILY_LOOK.season.color} 18%, transparent)` }} aria-hidden="true">
              <TileGlyph icon={FAMILY_LOOK.season.icon} color={FAMILY_LOOK.season.color} size={32} />
            </span>
            <h2 className="flex-1 text-base">{FAMILY.season}</h2>
            <span className="text-sm text-gray-400 tabular-nums">{seasons.length}</span>
          </div>
          <div className="flex flex-wrap items-start gap-3">
            {seasons.map((a) => (
              <button
                key={a.id}
                className={`rounded-[16px] p-0.5 transition-transform active:scale-95 ${shown?.id === a.id ? 'ring-2 ring-brand' : ''}`}
                onClick={() => {
                  setSel(a)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                aria-label={a.name}
              >
                <Medal a={a} at={g.unlocked.get(a.id)} size={56} />
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-2">
        {families.map((f) => {
          const list = ACHIEVEMENTS.filter((a) => familyOf(a) === f)
          const have = list.filter((a) => g.unlocked.has(a.id)).length
          return (
            <div key={f} className="card">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-[30%]" style={{ color: FAMILY_LOOK[f]?.color, background: `color-mix(in oklab, ${FAMILY_LOOK[f]?.color} 18%, transparent)` }} aria-hidden="true">
                  <TileGlyph icon={FAMILY_LOOK[f]?.icon ?? 'trophy'} color={FAMILY_LOOK[f]?.color ?? 'var(--color-gold)'} size={32} />
                </span>
                <h2 className="flex-1 text-base">{FAMILY[f] ?? f}</h2>
                <span className="text-sm text-gray-400 tabular-nums">
                  {have}/{list.length}
                </span>
              </div>
              <div className="flex flex-wrap items-start gap-3">
                {list.map((a) => (
                  <button
                    key={a.id}
                    className={`rounded-[16px] p-0.5 transition-transform active:scale-95 ${shown?.id === a.id ? 'ring-2 ring-brand' : ''}`}
                    onClick={() => {
                      setSel(a)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    aria-label={`${a.name}${g.unlocked.has(a.id) ? ` (${t('conseguido')})` : ''}`}
                  >
                    <Medal a={a} at={g.unlocked.get(a.id)} p={ratio(a, g.stats)} size={56} />
                    <span className="block text-center text-xs font-bold text-gray-400 tabular-nums" aria-hidden="true">
                      {a.stat === 'freezesUsed' ? t('hielo') : shortGoal(a)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </section>
    </div>
  )
}
