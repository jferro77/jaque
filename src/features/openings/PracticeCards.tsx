import { useState } from 'react'
import type { GuideLine } from '../../lib/guide'
import { nextLine, type Mastery, type SlipGroup } from '../../lib/openingBook'
import { localSan } from '../../lib/openings'
import { t } from '../../i18n'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'
import MiniBoard from '../board/MiniBoard'
import { plyLabel } from './explorerData'
import { MASTERY } from './guideLevels'
import type { LineState, Practice, YourGames } from './openingPractice'

/* Practicar y mantener una apertura, dentro de su ficha: qué dominas, el rival que se sale del guion y tus partidas. */

const STATES: Mastery[] = ['solid', 'weak', 'new']

/** «Lo que ya dominas»: cuánto llevas y un botón para la que toca. Debajo, el rival que se sale del guion. */
export function MasteryCard({ lines, onLine, onSurprise }: { /** Las del nivel elegido. */ lines: LineState[]; onLine: (l: LineState) => void; onSurprise: () => void }) {
  const count = (s: Mastery) => lines.filter((l) => l.state === s).length
  const next = nextLine(lines)
  const known = lines.some((l) => l.state !== 'new')
  return (
    <section className="card space-y-4" aria-labelledby="mastery-title" data-testid="mastery" data-tour="opening-mastery">
      <h2 id="mastery-title" className="text-xl">
        {t('Lo que ya dominas')}
      </h2>
      <div className="flex h-4 gap-0.5 overflow-hidden rounded-full bg-gray-700" aria-hidden="true">
        {STATES.filter((s) => s !== 'new' && count(s)).map((s) => (
          <span key={s} style={{ width: `${(100 * count(s)) / lines.length}%`, background: MASTERY[s].color }} />
        ))}
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        {STATES.map((s) => (
          <div key={s} className="flex flex-col-reverse items-center gap-1" data-testid={`mastery-${s}`}>
            <dt className="text-sm text-gray-400">{count(s) === 1 ? MASTERY[s].one : MASTERY[s].many}</dt>
            <dd className="flex items-center gap-1.5">
              <RichIcon name={MASTERY[s].icon} color={MASTERY[s].color} size={26} />
              <span className="figure text-2xl leading-none">{count(s)}</span>
            </dd>
          </div>
        ))}
      </dl>
      {next ? (
        <button className="btn btn-primary min-h-12 w-full" onClick={() => onLine(next)} data-testid="mastery-next">
          <Icon name={next.state === 'weak' ? 'refresh' : 'play'} size={18} />
          <span className="min-w-0 truncate">{next.state === 'weak' ? t('Repasar: {name}', { name: next.line.name }) : t('Aprender: {name}', { name: next.line.name })}</span>
        </button>
      ) : (
        <p className="text-center font-semibold text-gray-200">{t('Lo dominas todo. Que el rival te sorprenda.')}</p>
      )}
      {!next || known ? <p className="text-center text-sm text-gray-400">{t('Una respuesta queda dominada cuando la recuerdas otro día.')}</p> : null}
      <button
        className="flex min-h-16 w-full items-center gap-3 rounded-[14px] bg-gray-700/40 p-3 text-left transition-transform enabled:hover:bg-gray-700 enabled:active:scale-[0.99] disabled:opacity-70"
        disabled={!known}
        onClick={onSurprise}
        data-testid="surprise-start"
      >
        <RichIcon name={known ? 'swords' : 'lock'} color="var(--color-tactics)" size={40} />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold leading-tight">{t('El rival se sale del guion')}</span>
          <span className="block text-sm text-gray-400">{known ? t('Juega lo que juega la gente, también errores. ¿Sabrás responder?') : t('Aprende antes una línea')}</span>
        </span>
        {known && <Icon name="arrow" size={18} />}
      </button>
    </section>
  )
}

const FEW = 3

/** «En tus partidas»: dónde te saliste de la apertura, con un botón para practicar justo eso. */
export function YourGamesCard({ games, practice, onPractice, onGame }: { games: YourGames | undefined; practice: Practice; onPractice: (line: GuideLine, from: number) => void; onGame?: (id: string, ply: number) => void }) {
  const [all, setAll] = useState(false)
  if (!games?.reached) return null
  const since = new Map(practice.lines.map((l) => [l.line.id, l.since]))
  /** Ya tenías la línea en tu repertorio la última vez que te pasó. */
  const had = (g: SlipGroup) => g.games[0].playedAt > (since.get(g.move.line.id) ?? Infinity)
  const slips = [...games.slips].sort((a, b) => Number(had(b)) - Number(had(a)))
  const out = slips.reduce((n, g) => n + g.games.length, 0)
  return (
    <section className="card space-y-3" aria-labelledby="games-title" data-testid="your-games">
      <h2 id="games-title" className="text-xl">
        {t('En tus partidas')}
      </h2>
      <p className="text-gray-300">
        {games.reached === 1 ? t('Has llegado a esta apertura en 1 partida.') : t('Has llegado a esta apertura en {n} partidas.', { n: games.reached })}{' '}
        <b>{out === 0 ? t('Nunca te saliste de ella.') : out === 1 ? t('Te saliste en 1.') : t('Te saliste en {n}.', { n: out })}</b>
      </p>
      {games.traps.set > 0 && (
        <p className="flex items-center gap-2 text-gray-300" data-testid="your-traps">
          <RichIcon name="target" color="var(--color-ok)" size={24} />
          {games.traps.set === 1 ? t('Pusiste 1 trampa.') : t('Pusiste {n} trampas.', { n: games.traps.set })} <b>{games.traps.fell === 1 ? t('El rival picó 1 vez.') : t('El rival picó {n} veces.', { n: games.traps.fell })}</b>
        </p>
      )}
      <ul className="space-y-2">
        {slips.slice(0, all ? undefined : FEW).map((g) => {
          const { line, ply, san } = g.move
          return (
            <li key={g.at} className="rounded-[14px] bg-gray-700/40 p-2.5" data-testid="slip">
              <div className="flex items-center gap-3">
                <MiniBoard fen={`${g.at} 0 1`} orientation={practice.book.color} size={92} />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm text-gray-400">
                    {t('Jugaste')} <span className="figure text-base text-coral">{g.played.slice(0, 2).map((p) => localSan(p.san)).join(', ')}</span>
                    {g.games.length > 1 && ` · ${t('{n} veces', { n: g.games.length })}`}
                  </p>
                  <p className="text-sm text-gray-400">
                    {t('Aquí se juega')} <span className="figure text-lg text-ok">{plyLabel(ply, san)}</span>
                  </p>
                  {!had(g) && <p className="text-sm text-gray-400">{t('Aún no la tenías en tu repertorio')}</p>}
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button className="btn btn-primary min-h-11 flex-1" onClick={() => onPractice(line, ply - 1)}>
                  <Icon name="target" size={18} /> {t('Practicar')}
                </button>
                {onGame && (
                  <button className="btn min-h-11" onClick={() => onGame(g.games[0].id, g.games[0].ply)}>
                    {t('Ver la partida')}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {!all && slips.length > FEW && (
        <button className="btn w-full" onClick={() => setAll(true)}>
          {t('Ver los {n}', { n: slips.length })}
        </button>
      )}
    </section>
  )
}
