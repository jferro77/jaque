import { classWhy, lossEdges, SCALE, type WhyKey } from '../../lib/classWhy'
import { decimal } from '../../lib/format'
import { CLASS_INFO, type MoveReview } from '../../lib/review'
import { t } from '../../i18n'
import MoveBadge from './MoveBadge'

/** 0,058 → «5,8»; sin decimales desde 10. */
const points = (x: number) => (x >= 0.0995 || x === 0 ? String(Math.round(x * 100)) : decimal(x * 100).replace(/[.,]0$/, ''))

const TITLE: Record<WhyKey, string> = {
  book: t('Apertura conocida: no se juzga'),
  forced: t('Única jugada legal: no se juzga'),
  sacrifice: t('Entrega una pieza y sale bien'),
  only: t('Solo servía esta'),
  problem: t('Solo hay una buena respuesta'),
  gift: t('Regalo sin aprovechar'),
  won: t('Se escapa una partida ganada'),
  mateLost: t('Se escapa un mate'),
  mateLonger: t('Tarda más en dar mate'),
  mateAllowed: t('Permite mate'),
  mateLate: t('Ya estaba perdida'),
  mateSooner: t('Recibe mate antes'),
  notWorse: t('Cuesta mucho, pero no queda peor'),
  noMaterial: t('Cuesta mucho, pero no material'),
}
const BEFORE_AFTER: [string, string] = [t('Antes'), t('Después')]
const PAIR: Partial<Record<WhyKey, [string, string]>> = {
  only: [t('Esta'), t('La segunda')],
  problem: [t('La buena'), t('Otra')],
  gift: [t('Regalo'), t('Se escapa')],
}

/** «¿Por qué?» de una jugada: la pérdida entre las fronteras de las clases o, si decidió otra regla, lo que pesó. */
export default function WhyBar({ m }: { m: MoveReview }) {
  const why = classWhy(m)
  if (!why) return null
  const { color, name } = CLASS_INFO[m.cls]
  if (why.kind === 'scale') {
    const lost = points(why.loss)
    return (
      <div className="g-why" role="img" aria-label={t('{cls}: pierde un {n} % de opciones de ganar', { cls: name, n: lost })} data-testid="why-scale">
        <div className="relative h-8" aria-hidden="true">
          <span className="g-why-pin" style={{ left: `clamp(13px, ${why.at * 100}%, calc(100% - 13px))`, ['--c' as string]: color }}>
            <MoveBadge cls={m.cls} size={26} />
          </span>
          <span className={`absolute top-0.5 text-lg font-extrabold leading-none tabular-nums text-gray-100 ${why.at > 0.5 ? 'left-0' : 'right-0'}`}>
            {why.loss > 0 && '−'}
            {lost} %
          </span>
        </div>
        <div className="g-why-track" aria-hidden="true">
          {SCALE.map((c) => (
            <span key={c} className={c === m.cls ? 'is-on' : ''} style={{ ['--c' as string]: CLASS_INFO[c].color }}>
              <MoveBadge cls={c} size={13} />
            </span>
          ))}
        </div>
        <div className="relative mt-1 h-3.5 text-[11px] font-bold leading-none tabular-nums text-gray-400" aria-hidden="true">
          {lossEdges().map((e, i) => (
            <span key={i} className="absolute -translate-x-1/2" style={{ left: `${((i + 1) / SCALE.length) * 100}%` }}>
              {points(e)}
            </span>
          ))}
        </div>
      </div>
    )
  }
  const [a, b] = why.kind === 'bars' ? (PAIR[why.key] ?? BEFORE_AFTER) : []
  return (
    <div className="g-why" data-testid={`why-${why.key}`}>
      <p className="flex items-center gap-2 text-sm font-extrabold text-gray-100">
        <MoveBadge cls={m.cls} size={22} /> {TITLE[why.key]}
      </p>
      {why.kind === 'bars' && (
        <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 text-xs font-bold">
          {([[a, why.a, 'var(--color-ok)'], [b, why.b, color]] as const).map(([label, value, c]) => (
            <div key={label} className="contents">
              <dt className="text-gray-300">{label}</dt>
              <dd className="contents">
                <span className="g-why-meter" aria-hidden="true">
                  <span style={{ width: `${value * 100}%`, background: c }} />
                </span>
                <span className="text-right tabular-nums text-gray-100">{Math.round(value * 100)} %</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
