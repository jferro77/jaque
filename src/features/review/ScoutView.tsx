import { useCallback, useEffect, useState } from 'react'
import { friendlyError } from '../../lib/format'
import { db, type ImportedGame } from '../../lib/db'
import { chesscomGames, lichessGames, usernameProblem } from '../../lib/external'
import { speedName } from '../../lib/format'
import { sanToSpanish } from '../../lib/openings'
import { headToHead, scoutReport, type MoveUse, type OpeningUse, type ScoutReport } from '../../lib/scout'
import GameRow from './GameRow'

type Site = 'lichess' | 'chesscom'

/**
 * «Estudia a tu rival»: sus aperturas con cada color, cómo le van, cómo responde a 1.e4 y 1.d4
 * y vuestro historial. Usa sus partidas públicas (no se guardan).
 */
export default function ScoutView({ rival, site, onOpenGame }: { rival?: string; site?: Site; onOpenGame: (id: string) => void }) {
  const [name, setName] = useState(rival ?? '')
  const [where, setWhere] = useState<Site>(site ?? 'lichess')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<{ who: string; site: Site; report: ScoutReport; h2h: ReturnType<typeof headToHead> } | null>(null)

  const search = useCallback(async (who: string, s: Site) => {
    if (!who.trim()) return
    setBusy(true)
    setError(null)
    try {
      const problem = usernameProblem(who)
      if (problem) throw new Error(problem)
      const games: ImportedGame[] = s === 'lichess' ? await lichessGames(who.trim(), 100) : await chesscomGames(who.trim(), 3)
      if (!games.length) throw new Error('No hay partidas públicas recientes de ese usuario.')
      const mine = await db.games.toArray()
      setData({ who: who.trim(), site: s, report: scoutReport(games), h2h: headToHead(mine, who) })
    } catch (e) {
      setData(null)
      setError(friendlyError(e, { site: s === 'lichess' ? 'Lichess' : 'Chess.com' }))
    } finally {
      setBusy(false)
    }
  }, [])

  // Si llega un rival desde una partida, se busca directamente.
  useEffect(() => {
    if (rival) void Promise.resolve().then(() => search(rival, site ?? 'lichess'))
  }, [rival, site, search])

  const r = data?.report
  return (
    <div className="space-y-4">
      <form
        className="card flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          search(name, where)
        }}
      >
        <label className="min-w-48 flex-1 text-sm">
          <span className="block text-gray-400">Usuario de tu próximo rival</span>
          <input className="input w-full" required autoCapitalize="none" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="flex gap-1 rounded-full bg-gray-900 p-1" role="group" aria-label="Plataforma">
          {(['lichess', 'chesscom'] as Site[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={where === s}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${where === s ? 'bg-gray-100 text-gray-900' : 'text-gray-300'}`}
              onClick={() => setWhere(s)}
            >
              {s === 'lichess' ? 'Lichess' : 'Chess.com'}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Estudiando…' : 'Estudiar'}
        </button>
        {error && <p className="w-full text-sm text-coral">{error}</p>}
      </form>

      {!data && !busy && !error && (
        <p className="text-sm text-gray-400">
          Antes de una partida o un torneo: mira qué aperturas juega tu rival, dónde le va peor y prepárate.
        </p>
      )}

      {data && r && (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Rival" value={data.who} />
            <Stat label="Rating" value={r.rating ? String(r.rating) : '—'} sub={data.site === 'lichess' ? 'Lichess' : 'Chess.com'} />
            <Stat label="Partidas vistas" value={String(r.games)} sub={r.speeds.slice(0, 2).map((s) => speedName(s.speed)).join(', ')} />
            <Stat label="Puntúa" value={`${r.score} %`} />
          </div>

          <Tips r={r} />

          <div className="grid gap-3 md:grid-cols-2">
            <OpeningCard title="Con blancas" list={r.white} moves={r.firstMoves} movesLabel="Su primera jugada" />
            <OpeningCard title="Con negras" list={r.black} moves={r.vsE4} movesLabel="Contra 1.e4" extra={r.vsD4} extraLabel="Contra 1.d4" />
          </div>

          <section className="card space-y-2">
            <h3 className="font-semibold">Vuestro historial</h3>
            {data.h2h.games.length ? (
              <>
                <p className="text-sm text-gray-300">
                  {data.h2h.wins} victorias · {data.h2h.draws} tablas · {data.h2h.losses} derrotas
                </p>
                <ul className="divide-y divide-gray-700 overflow-hidden rounded-[12px] bg-gray-900">
                  {data.h2h.games.slice(0, 5).map((g) => (
                    <li key={g.id}>
                      <GameRow game={g} onOpen={() => onOpenGame(g.id)} />
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-sm text-gray-400">No tienes partidas contra este rival en Jaque.</p>
            )}
          </section>
        </>
      )}
    </div>
  )
}

/** Consejos sencillos: su apertura más jugada y dónde puntúa peor (con al menos 3 partidas). */
function Tips({ r }: { r: ScoutReport }) {
  const tips: string[] = []
  const first = r.firstMoves[0]
  if (first && first.pct >= 60) tips.push(`Con blancas casi siempre abre 1.${sanToSpanish(first.san)} (${first.pct} %): prepara tu respuesta.`)
  const weak = (l: OpeningUse[]) => l.filter((o) => o.games >= 3).sort((a, b) => a.score - b.score)[0]
  const wb = weak(r.black)
  if (wb && wb.score < 50) tips.push(`Con negras le cuesta en «${wb.name}» (puntúa ${wb.score} %). Si puedes, llévale ahí.`)
  const ww = weak(r.white)
  if (ww && ww.score < 50) tips.push(`Con blancas sufre en «${ww.name}» (puntúa ${ww.score} %).`)
  if (!tips.length) return null
  return (
    <div className="rounded-[14px] border-l-4 border-brand bg-brand-soft/40 p-4">
      <p className="font-semibold">Para preparar la partida</p>
      <ul className="mt-1 list-inside list-disc space-y-0.5 text-sm text-gray-200">
        {tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  )
}

function OpeningCard({ title, list, moves, movesLabel, extra, extraLabel }: { title: string; list: OpeningUse[]; moves: MoveUse[]; movesLabel: string; extra?: MoveUse[]; extraLabel?: string }) {
  const max = Math.max(1, ...list.map((o) => o.games))
  return (
    <section className="card space-y-3">
      <h3 className="font-semibold">{title}</h3>
      {list.length ? (
        <ul className="space-y-2">
          {list.map((o) => (
            <li key={o.name} className="text-sm">
              <div className="flex justify-between gap-2">
                <span className="truncate">{o.name}</span>
                <span className="shrink-0 tabular-nums text-gray-400">
                  {o.games} · puntúa {o.score} %
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-700">
                <div className="h-full rounded-full bg-brand" style={{ width: `${(o.games / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-400">Sin partidas con este color.</p>
      )}
      <MoveChips label={movesLabel} list={moves} />
      {extra && extraLabel && <MoveChips label={extraLabel} list={extra} />}
    </section>
  )
}

function MoveChips({ label, list }: { label: string; list: MoveUse[] }) {
  if (!list.length) return null
  return (
    <div className="text-sm">
      <span className="text-gray-400">{label}: </span>
      {list.map((m) => (
        <span key={m.san} className="mr-1.5 inline-block rounded-full bg-gray-900 px-2 py-0.5 font-semibold">
          {sanToSpanish(m.san)} <span className="font-normal text-gray-400">{m.pct} %</span>
        </span>
      ))}
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="min-w-0 rounded-[14px] bg-gray-800 p-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="figure truncate text-xl">{value}</p>
      {sub && <p className="truncate text-xs text-gray-500">{sub}</p>}
    </div>
  )
}
