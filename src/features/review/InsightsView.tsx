import Board from '../board/Board'
import curriculum from '../../content/curriculum.json'
import { LESSONS } from '../../content/lessons'
import { PILLAR_NAMES, SKILL_NAMES, THEME_LABELS, type Bucket, type Report, type SkillId } from '../../lib/insights'
import { decimal, percent } from '../../lib/format'
import { localSan } from '../../lib/openings'
import { themeName } from '../../lib/puzzles'
import { PHASE_NAMES } from '../../lib/review'
import { RELIABLE_GAMES } from '../../lib/plan'
import MoveBadge from './MoveBadge'
import { CONVERT_COLOR, useConvertSpots } from './convertSpots'
import { GlyphTile } from '../../ui/kit'
import Icon from '../../ui/Icon'
import { t } from '../../i18n'

export interface InsightsNav {
  onOpenGame: (gameId: string, ply?: number) => void
  onPractice: (theme: string) => void
  onLesson: (lessonId: string) => void
  onRetry: () => void
  /** «Remata tu ventaja» (NEW-003). */
  onConvert?: () => void
}

const pct = (x: number) => `${Math.round(x * 100)} %`
const available = new Set(LESSONS.map((l) => l.id))

/** Informe "en qué fallas": radar de habilidades, debilidades, fases, temas, aperturas, tiempo, evolución y récords. */
export default function InsightsView({ report: r, level, nav }: { report: Report; level: number; nav: InsightsNav }) {
  if (!r.games) return <p className="card text-gray-300">{t('Analiza algunas partidas para ver tu informe.')}</p>
  return (
    <div className="space-y-4">
      {r.games < RELIABLE_GAMES && (
        <p className="rounded-[14px] bg-[#ffd25c]/15 p-3 text-sm text-gray-100" data-testid="report-tentative">
          <span className="font-bold">{r.games === 1 ? t('Orientativo (1 partida).') : t('Orientativo ({n} partidas).', { n: r.games })}</span>{' '}
          {t('Con pocas partidas solo mostramos lo que se repite; a partir de {n} analizadas el informe es fiable.', { n: RELIABLE_GAMES })}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-[320px_1fr]">
        <Card title={t('Tus habilidades')}>
          <Radar skills={r.skills} />
          <p className="mt-1 text-center text-xs text-gray-400">
            {t('{n} partidas · precisión media {acc} · {pct} de los puntos', { n: r.games, acc: percent(r.accuracy), pct: pct(r.score) })}
          </p>
          {nav.onConvert && <ConvertButton onOpen={nav.onConvert} />}
        </Card>
        <Card title={t('En qué fallas')}>
          {r.weaknesses.length === 0 && <p className="text-gray-300">{t('No vemos debilidades claras todavía. Analiza más partidas.')}</p>}
          <ul className="space-y-3">
            {r.weaknesses.map((w) => {
              const lesson =
                curriculum.find((c) => c.level === level && c.themes.some((t) => w.themes.includes(t))) ??
                curriculum.find((c) => c.level === level && c.pillar === w.pillar)
              return (
                <li key={w.id} className="rounded-lg bg-gray-700/50 p-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{w.label}</span>
                    <span className="text-xs text-gray-400">{PILLAR_NAMES[w.pillar]}</span>
                    <span className="ml-auto h-2 w-20 overflow-hidden rounded-lg bg-gray-600">
                      <span className="block h-full bg-red-400" style={{ width: `${Math.round(w.severity * 100)}%` }} />
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">{w.detail}</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {w.themes.slice(0, 2).map((th) => (
                      <button key={th} className="btn text-sm" onClick={() => nav.onPractice(th)}>
                        {t('Puzzles: {theme}', { theme: themeName(th).toLowerCase() })}
                      </button>
                    ))}
                    {lesson &&
                      (available.has(lesson.id) ? (
                        <button className="btn text-sm" onClick={() => nav.onLesson(lesson.id)}>
                          {t('Lección: {title}', { title: lesson.title })}
                        </button>
                      ) : (
                        <span className="self-center text-xs text-gray-400">{t('Lección {id} «{title}» (próximamente)', { id: lesson.id, title: lesson.title })}</span>
                      ))}
                  </div>
                </li>
              )
            })}
          </ul>
          <button className="btn btn-primary mt-3" onClick={nav.onRetry}>
            {t('Entrenar con mis errores')}
          </button>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title={t('Por fase')}>
          <table className="w-full text-sm">
            <thead className="text-gray-400">
              <tr>
                <th className="text-left">{t('Fase')}</th>
                <th>{t('Jugadas')}</th>
                <th>{t('Precisión')}</th>
                <th>{t('Errores / 10 jugadas')}</th>
              </tr>
            </thead>
            <tbody>
              {r.phases.map((p) => (
                <tr key={p.phase} className="text-center">
                  <td className="text-left">{PHASE_NAMES[p.phase]}</td>
                  <td>{p.moves}</td>
                  <td>{p.moves ? `${Math.round(p.accuracy)} %` : '—'}</td>
                  <td>{p.moves ? decimal(p.errorRate) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card title={t('Por tema táctico')}>
          {r.themes.length === 0 ? (
            <p className="text-gray-300">{t('Sin errores tácticos detectados.')}</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-gray-400">
                <tr>
                  <th className="text-left">{t('Tema')}</th>
                  <th>{t('Permitidos')}</th>
                  <th>{t('No vistos')}</th>
                </tr>
              </thead>
              <tbody>
                {r.themes.map((t) => (
                  <tr key={t.theme} className="text-center">
                    <td className="text-left" title={`${THEME_LABELS[t.theme]?.allowed} / ${THEME_LABELS[t.theme]?.missed}`}>
                      {t.label}
                    </td>
                    <td>{t.allowed}</td>
                    <td>{t.missed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card title={t('Por apertura')}>
          <Buckets rows={r.openings.slice(0, 8)} />
        </Card>
        <Card title={t('Por ritmo y reloj')}>
          <Buckets rows={r.speeds} />
          <p className="mt-2 text-sm text-gray-300">
            {r.timeTrouble.withClock
              ? t('Apuros de tiempo en {games} de {clock} partidas con reloj; {inTrouble} de {errors} errores llegaron con poco tiempo', { games: r.timeTrouble.games, clock: r.timeTrouble.withClock, inTrouble: r.timeTrouble.errorsInTrouble, errors: r.timeTrouble.errors }) +
  (r.timeTrouble.lostOnTime ? t('; {n} derrotas por tiempo', { n: r.timeTrouble.lostOnTime }) : '') + '.'
              : t('Sin datos de reloj (reimporta las partidas para obtenerlos).')}
          </p>
        </Card>
        <Card title={t('Ventajas y defensa')}>
          <p className="text-sm text-gray-200">
            {t('Aprovechar ventaja:')}{' '}
            {r.conversion.chances ? t('{won} de {n} partidas ganadas yendo claramente mejor.', { won: Math.round(r.conversion.won), n: r.conversion.chances }) : t('sin datos.')}
          </p>
          <p className="text-sm text-gray-200">
            {t('Recursos defensivos:')}{' '}
            {r.defense.chances ? t('salvaste {saved} de {n} partidas que ibas perdiendo.', { saved: r.defense.saved, n: r.defense.chances }) : t('sin datos.')}
          </p>
        </Card>
        <Card title={t('Por hora del día')}>
          <Buckets rows={r.hours} />
        </Card>
      </div>

      <Card title={t('Evolución')}>
        <Trend points={r.trend} />
        {r.improved.length > 0 && (
          <p className="mt-2 text-sm text-green-300">
            {t('Has mejorado en: {list}.', { list: r.improved.map((i) => i.label.toLowerCase()).join(', ') })}
          </p>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title={t('Récords')}>
          <ul className="space-y-1 text-sm">
            {r.records.bestAccuracy && (
              <Rec label={t('Tu mejor partida (precisión)')} value={percent(r.records.bestAccuracy.accuracy)} onClick={() => nav.onOpenGame(r.records.bestAccuracy!.gameId)} />
            )}
            {r.records.mostBrilliants && (
              <Rec label={t('Más brillantes en una partida')} value={String(r.records.mostBrilliants.count)} onClick={() => nav.onOpenGame(r.records.mostBrilliants!.gameId)} />
            )}
            {r.records.bestWinVs && (
              <Rec label={t('Victoria contra el rival más fuerte')} value={String(r.records.bestWinVs.rating)} onClick={() => nav.onOpenGame(r.records.bestWinVs!.gameId)} />
            )}
            {r.records.longestWin && (
              <Rec label={t('Victoria más larga')} value={t('{n} jugadas', { n: r.records.longestWin.moves })} onClick={() => nav.onOpenGame(r.records.longestWin!.gameId)} />
            )}
            {r.records.cleanest && (
              <Rec label={t('Partida más limpia (30+ jugadas)')} value={t('{n} fallos', { n: r.records.cleanest.errors })} onClick={() => nav.onOpenGame(r.records.cleanest!.gameId)} />
            )}
          </ul>
        </Card>
        <Card title={t('Tus brillantes ({n})', { n: r.brilliants.length })}>
          {r.brilliants.length === 0 ? (
            <p className="text-sm text-gray-300">{t('Aún no tienes jugadas brillantes. Un sacrificio correcto aparecerá aquí.')}</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {r.brilliants
                .slice(-9)
                .reverse()
                .map((b) => (
                  <button key={`${b.gameId}#${b.ply}`} className="text-left" onClick={() => nav.onOpenGame(b.gameId, b.ply)}>
                    <div className="pointer-events-none">
                      <Board fen={b.fenBefore} orientation={b.color === 'w' ? 'white' : 'black'} arrows={[b.uci]} />
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs">
                      <MoveBadge cls="brilliant" size={14} /> {localSan(b.san)} vs {b.opponent}
                    </p>
                  </button>
                ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card">
      <h3 className="mb-2 font-semibold">{title}</h3>
      {children}
    </section>
  )
}

function Rec({ label, value, onClick }: { label: string; value: string; onClick: () => void }) {
  return (
    <li>
      <button className="flex w-full justify-between rounded-lg px-1 hover:bg-gray-700" onClick={onClick}>
        <span className="text-gray-300">{label}</span>
        <span className="font-semibold">{value}</span>
      </button>
    </li>
  )
}

function Buckets({ rows }: { rows: Bucket[] }) {
  if (!rows.length) return <p className="text-sm text-gray-300">{t('Sin datos.')}</p>
  return (
    <table className="w-full text-sm">
      <thead className="text-gray-400">
        <tr>
          <th className="text-left" />
          <th>{t('Partidas')}</th>
          <th>{t('Puntos')}</th>
          <th>{t('Precisión')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((b) => (
          <tr key={b.key} className="text-center">
            <td className="max-w-48 truncate text-left" title={b.label}>
              {b.label}
            </td>
            <td>{b.games}</td>
            <td className={b.score >= 0.5 ? 'text-green-300' : 'text-red-300'}>{pct(b.score)}</td>
            <td>{Math.round(b.accuracy)} %</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Habilidad «Aprovechar ventaja» → posiciones ganadas que se escaparon, para rematarlas (NEW-003). */
function ConvertButton({ onOpen }: { onOpen: () => void }) {
  const st = useConvertSpots()
  if (!st?.spots.length) return null
  const n = st.pending.length
  return (
    <button
      className="mt-3 flex w-full items-center gap-3 rounded-[18px] p-2.5 text-left transition-transform active:scale-[0.98]"
      style={{ background: `color-mix(in srgb, ${CONVERT_COLOR} 14%, transparent)` }}
      onClick={onOpen}
      data-testid="convert-open"
    >
      <GlyphTile icon="trophy" color={CONVERT_COLOR} size={40} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-xs text-gray-400">{SKILL_NAMES.conversion}</span>
        <span className="block font-display font-bold">{t('Remata tus ventajas')}</span>
      </span>
      {n > 0 ? (
        <span className="figure grid h-8 min-w-8 place-items-center rounded-full px-2 text-base text-gray-900" style={{ background: CONVERT_COLOR }}>
          {n}
        </span>
      ) : (
        <Icon name="check" size={20} />
      )}
    </button>
  )
}

const AXES: SkillId[] = ['opening', 'tactics', 'endgame', 'conversion', 'defense', 'time']

function Radar({ skills }: { skills: Record<SkillId, number | null> }) {
  const c = 150
  const R = 95
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / AXES.length
    return [c + Math.cos(a) * R * v, c + Math.sin(a) * R * v]
  }
  const poly = AXES.map((k, i) => pt(i, (skills[k] ?? 0) / 100).join(',')).join(' ')
  return (
    <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-72" role="img" aria-label={t('Radar de habilidades')}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={AXES.map((_, i) => pt(i, f).join(',')).join(' ')} fill="none" stroke="#4b5563" />
      ))}
      {AXES.map((_, i) => {
        const [x, y] = pt(i, 1)
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#4b5563" />
      })}
      <polygon points={poly} fill="rgba(96,165,250,0.35)" stroke="#60a5fa" strokeWidth="2" />
      {AXES.map((k, i) => {
        const [x, y] = pt(i, 1.22)
        const v = skills[k]
        return (
          <text key={k} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill={v === null ? '#6b7280' : '#e5e7eb'}>
            <tspan x={x} dy="-0.4em">{SKILL_NAMES[k]}</tspan>
            <tspan x={x} dy="1.2em" fontWeight="bold">{v === null ? '—' : v}</tspan>
          </text>
        )
      })}
    </svg>
  )
}

function Trend({ points }: { points: Report['trend'] }) {
  if (points.length < 2) return <p className="text-sm text-gray-300">{t('Hacen falta al menos dos partidas.')}</p>
  const W = 600
  const H = 120
  const x = (i: number) => (i / (points.length - 1)) * W
  const acc = points.map((p, i) => `${x(i)},${H - (p.accuracy / 100) * H}`).join(' ')
  const rs = points.map((p) => p.rating).filter((v): v is number => !!v)
  const lo = Math.min(...rs) - 50
  const hi = Math.max(...rs) + 50
  const rating = rs.length
    ? points
        .map((p, i) => (p.rating ? `${x(i)},${H - ((p.rating - lo) / (hi - lo)) * H}` : null))
        .filter(Boolean)
        .join(' ')
    : ''
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-32 w-full rounded-lg bg-gray-700" preserveAspectRatio="none" role="img" aria-label={t('Evolución de la precisión y el rating')}>
        <polyline points={acc} fill="none" stroke="#60a5fa" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {rating && <polyline points={rating} fill="none" stroke="#fbbf24" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
      </svg>
      <p className="mt-1 text-xs text-gray-400">
        <span className="text-blue-400">━</span> {t('precisión por partida ·')} <span className="text-amber-400">━</span> rating
        {rs.length ? ` (${Math.min(...rs)}–${Math.max(...rs)})` : ''}
      </p>
    </div>
  )
}
