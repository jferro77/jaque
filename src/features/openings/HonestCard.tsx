import type { ReactNode } from 'react'
import { GUIDE_FACTS } from '../../content/guideFacts'
import { decimal } from '../../lib/format'
import { DEPTHS, sansOf, type Guide } from '../../lib/guide'
import { FEW_RESULTS, resultShares, riskOf, totalGames, type Risk } from '../../lib/guideFacts'
import { localSan } from '../../lib/openings'
import { winProb } from '../../lib/review'
import { CoachSays } from '../../ui/kit'
import RichIcon, { type RichIconName } from '../../ui/RichIcon'
import { locale, t } from '../../i18n'
import { plyLabel } from './explorerData'
import { LEVELS, RISK } from './guideLevels'

/*
 * La ficha sincera (docs/plan-aperturas.md, propuesta 9): lo que arriesgas y lo que ganas con esta apertura, de un vistazo.
 * Todas las cifras salen de src/content/guideFacts.json.
 */

const PIECE: Record<string, { icon: RichIconName; names: string[] }> = {
  q: { icon: 'queen', names: [t('Una dama')] },
  r: { icon: 'rook', names: [t('Una torre')] },
  b: { icon: 'bishop', names: [t('Un alfil')] },
  n: { icon: 'knight', names: [t('Un caballo')] },
  p: { icon: 'pawn', names: [t('Un peón'), t('Dos peones'), t('Tres peones')] },
}

const givenText = (gives: string) =>
  Object.entries(PIECE)
    .flatMap(([k, p]) => {
      const n = gives.split(k).length - 1
      return n ? [p.names[n - 1] ?? `${n} × ${p.names[0]}`] : []
    })
    .join(' + ') || t('Nada')

function Tile({ label, children, value }: { label: string; children: ReactNode; value: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-[14px] bg-gray-700/40 px-1.5 py-3 text-center">
      <dt className="text-sm leading-tight text-gray-400">{label}</dt>
      <dd className="flex flex-1 flex-col items-center justify-between gap-1.5">
        <span className="flex h-10 items-center justify-center" aria-hidden="true">
          {children}
        </span>
        <span className="text-[15px] font-extrabold leading-tight">{value}</span>
      </dd>
    </div>
  )
}

/** Barra partida en trozos (en %), con su frase debajo. */
function Split({ title, parts, children }: { title: string; parts: { size: number; color: string }[]; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-1.5 text-base">{title}</h3>
      <div className="flex h-4 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {parts.map((p, i) => (
          <span key={i} style={{ width: `${p.size}%`, background: p.color }} />
        ))}
      </div>
      <div className="mt-1.5 text-sm text-gray-400">{children}</div>
    </div>
  )
}

export default function HonestCard({ guide }: { guide: Guide }) {
  const f = GUIDE_FACTS[guide.id]
  if (!f) return null
  const risk = riskOf(f)
  const [win, draw, loss] = resultShares(f)
  const games = totalGames(f)
  const mine = 100 * winProb({ cp: f.worst })
  // «1.e4 e5 2.Cf3 Cf6»: desde ahí se cuenta a cuántos te lo encuentras.
  const begins = sansOf(guide.start)
    .slice(0, guide.reachFrom ?? 2)
    .map((san, i) => (i % 2 ? localSan(san) : plyLabel(i, san)))
    .join(' ')
  return (
    <section className="card space-y-5" aria-labelledby="honest-title" data-testid="honest-card" data-tour="guide-honest">
      <h2 id="honest-title" className="text-xl">
        {t('La ficha sincera')}
      </h2>
      <dl className="grid grid-cols-3 gap-2">
        <Tile label={t('Riesgo')} value={RISK[risk].word}>
          <span className="flex items-end gap-1">
            {([1, 2, 3] as Risk[]).map((n) => (
              <span key={n} className="w-3.5 rounded-[4px]" style={{ height: 10 + n * 8, background: n <= risk ? RISK[risk].color : 'var(--color-gray-700)' }} />
            ))}
          </span>
        </Tile>
        <Tile label={t('Lo que das')} value={givenText(f.gives)}>
          {f.gives ? [...f.gives].map((k, i) => <RichIcon key={i} name={PIECE[k].icon} color="var(--color-openings)" size={f.gives.length > 1 ? 30 : 38} />) : <RichIcon name="check" size={34} />}
        </Tile>
        <Tile label={t('Caen en una trampa')} value={t('{n} de cada 100', { n: f.traps })}>
          <RichIcon name="bolt" color="var(--color-tactics)" size={38} />
        </Tile>
      </dl>

      <Split
        title={t('Si el rival acierta siempre')}
        parts={[
          { size: mine, color: 'var(--color-openings)' },
          { size: 100 - mine, color: 'var(--color-gray-500)' },
        ]}
      >
        <p className="flex justify-between font-semibold text-gray-200" aria-hidden="true">
          <span>{t('Tú')}</span>
          <span>{t('Rival')}</span>
        </p>
        <p>{f.worst <= -20 ? t('El ordenador te ve {n} peones por debajo.', { n: decimal(-f.worst / 100) }) : f.worst >= 60 ? t('El ordenador te ve {n} peones por encima.', { n: decimal(f.worst / 100) }) : t('El ordenador lo ve igualado.')}</p>
      </Split>

      <Split
        title={t('Entre personas')}
        parts={[
          { size: win, color: 'var(--color-ok)' },
          { size: draw, color: 'var(--color-gray-500)' },
          { size: loss, color: 'var(--color-coral)' },
        ]}
      >
        <p className="font-semibold text-gray-200">{t('De cada 100: ganas {win}, empatas {draw} y pierdes {loss}.', { win, draw, loss })}</p>
        <p>
          {t('{n} partidas reales', { n: games.toLocaleString(locale()) })}
          {games < FEW_RESULTS && ` · ${t('son pocas: tómalo con cuidado')}`}
        </p>
      </Split>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <RichIcon name="swords" size={34} />
          <p className="text-sm text-gray-400">
            <span className="block text-[15px] font-extrabold text-gray-100">{guide.against || guide.met ? t('Te lo juegan {n} de cada 100', { n: f.reach }) : t('Te dejan jugarla {n} de cada 100', { n: f.reach })}</span>
            {t('cuando empieza {moves}', { moves: begins })}
          </p>
        </div>
        <div>
          <h3 className="mb-1.5 text-base">{t('Cuánto hay que estudiar')}</h3>
          <ul className="grid grid-cols-3 gap-2">
            {DEPTHS.map((d) => (
              <li key={d} className="flex flex-col items-center gap-1 text-center text-sm">
                <RichIcon name={LEVELS[d].icon} color={LEVELS[d].color} size={28} label={LEVELS[d].name} />
                <span className="figure text-gray-200">{t('{n} partes', { n: f.parts[d - 1] })}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <CoachSays mood="explica" size={44}>
        <p>{guide.honest}</p>
      </CoachSays>
    </section>
  )
}
