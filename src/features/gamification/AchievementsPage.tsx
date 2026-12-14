import { useState } from 'react'
import { ACHIEVEMENTS, progress, type Achievement } from '../../lib/achievements'
import { useGamiState } from './store'
import Notice from '../../ui/Notice'
import Icon from '../../ui/Icon'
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
}

/** Familias que salen de tus partidas importadas. */
const FROM_GAMES = new Set(['games', 'accuracy', 'brilliant', 'upset'])

/** Logros de una sola partida (una hazaña): se consiguen o no, sin «porcentaje». */
const isFeat = (a: Achievement) => a.stat === 'bestUpset' || a.stat === 'bestGameAccuracy'
const ratio = (a: Achievement, stats: Parameters<typeof progress>[1]) => (isFeat(a) && stats[a.stat] < a.goal ? 0 : progress(a, stats))

/** Lo que distingue a cada medalla de su familia (7 días, 30 días…). */
const shortGoal = (a: Achievement) => (a.goal >= 1000 ? `${a.goal / 1000}k` : String(a.goal))

/** Bronce, plata, oro, platino y diamante según el escalón del logro. */
const TIER = [
  'from-[#e7a36a] to-[#9c5a2b]',
  'from-[#eef1f6] to-[#9aa3b5]',
  'from-[#ffe17a] to-[#d99a12]',
  'from-[#b9f3ff] to-[#4fa8c9]',
  'from-[#e6c8ff] to-[#8a4fe0]',
]

/** El congelador va con la racha: solo tendría una medalla suelta. */
const familyOf = (a: Achievement) => (a.id.startsWith('freeze') ? 'streak' : a.id.replace(/-\d+$/, ''))
const tierOf = (a: Achievement) => Number(a.id.match(/-(\d+)$/)?.[1] ?? 1) - 1

function Medal({ a, at, p, size = 64 }: { a: Achievement; at?: number; p: number; size?: number }) {
  const r = 46
  const c = 2 * Math.PI * r
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      {!at && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-gray-700)" strokeWidth="6" />
          {p > 0 && <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-brand)" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} />}
        </svg>
      )}
      <span
        className={`relative grid place-items-center rounded-full ${at ? `bg-gradient-to-br ${TIER[tierOf(a)] ?? TIER[0]} shadow-[inset_0_-3px_0_rgb(0_0_0/0.2),0_3px_8px_rgb(0_0_0/0.25)]` : 'bg-gray-900'}`}
        style={{ width: size * 0.78, height: size * 0.78, fontSize: size * 0.36 }}
      >
        {/* Bloqueada: se intuye el metal que tendrá, para distinguir unas de otras. */}
        {!at && <span className={`absolute inset-0 rounded-full bg-gradient-to-br opacity-35 ${TIER[tierOf(a)] ?? TIER[0]}`} />}
        <span className={`relative ${at ? 'drop-shadow' : 'opacity-80 grayscale-[0.6]'}`} aria-hidden="true">
          {a.icon}
        </span>
      </span>
      {!at && (
        <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-gray-700 text-gray-300">
          <Icon name="lock" size={12} />
        </span>
      )}
    </span>
  )
}

/** Logros: colección de medallas por familia, con el progreso hacia la siguiente. */
export default function AchievementsPage() {
  const { data: g, error, retry } = useGamiState()
  const [sel, setSel] = useState<Achievement | null>(null)
  if (!g && error) return <Notice title={t('No se pudo cargar tu progreso')} actions={[{ label: t('Reintentar'), onClick: retry, primary: true }]} />
  if (!g) return <p className="text-gray-400">{t(t('Cargando…'))}</p>
  const got = ACHIEVEMENTS.filter((a) => g.unlocked.has(a.id))
  const families = [...new Set(ACHIEVEMENTS.map(familyOf))]
  const recent = [...got].sort((a, b) => (g.unlocked.get(b.id) ?? 0) - (g.unlocked.get(a.id) ?? 0)).slice(0, 3)
  const next = ACHIEVEMENTS.filter((a) => !g.unlocked.has(a.id))
    .map((a) => ({ a, p: ratio(a, g.stats) }))
    .sort((x, y) => y.p - x.p)
    .slice(0, 3)
  const shown = sel ?? next[0]?.a ?? recent[0]

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[20px] bg-gradient-to-br from-[#2a1f6b] to-[#1d2459] p-5 text-white sm:p-6">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#ffe17a] to-[#d99a12] text-3xl shadow-lg">🏆</span>
          <div className="min-w-0 flex-1">
            <h1 className="text-[28px] leading-tight">{t('Logros')}</h1>
            <p className="text-white/80">
              <b className="figure text-xl text-white">{got.length}</b> {t('de {total} medallas', { total: ACHIEVEMENTS.length })}
            </p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-gradient-to-r from-[#ffe17a] to-[#ffb02e]" style={{ width: `${(got.length / ACHIEVEMENTS.length) * 100}%` }} />
            </div>
          </div>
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
      </section>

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

      <section className="grid gap-3 sm:grid-cols-2">
        {families.map((f) => {
          const list = ACHIEVEMENTS.filter((a) => familyOf(a) === f)
          const have = list.filter((a) => g.unlocked.has(a.id)).length
          return (
            <div key={f} className="card">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-base">{FAMILY[f] ?? f}</h2>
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
