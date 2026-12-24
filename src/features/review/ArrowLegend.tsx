import { t } from '../../i18n'
import { ARROW_COLOR, ARROW_MARK, type ArrowKind } from './arrows'

/** Muestra de una flecha: mismo trazo y mismo dibujo que en el tablero. */
function Sample({ kind }: { kind: ArrowKind }) {
  const color = ARROW_COLOR[kind]
  return (
    <svg viewBox="0 0 46 18" width={46} height={18} aria-hidden="true" className="shrink-0">
      <path d="M4 9h27" stroke="#fff" strokeWidth={kind === 'best' ? 8 : 6} strokeLinecap="round" />
      <path d="M4 9h27" stroke={color} strokeWidth={kind === 'best' ? 5.5 : 3.5} strokeLinecap="round" strokeDasharray={kind === 'threat' ? '3 6' : undefined} />
      <path d="M30 2.5L43 9l-13 6.5z" fill={color} stroke="#fff" strokeWidth={1.2} />
      {ARROW_MARK[kind] && <svg x={5} y={-3} width={24} height={24} viewBox="14 14 72 72" dangerouslySetInnerHTML={{ __html: ARROW_MARK[kind] }} />}
    </svg>
  )
}

/** Qué es cada flecha del tablero. Ocupa siempre su sitio para que nada salte al pasar de jugada. */
export default function ArrowLegend({ kinds, mine }: { kinds: ArrowKind[]; mine: boolean }) {
  const name: Record<ArrowKind, string> = {
    played: mine ? t('Tu jugada') : t('Su jugada'),
    best: t('La mejor'),
    threat: mine ? t('Amenaza') : t('Tu ocasión'),
  }
  return (
    <ul className="flex min-h-6 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-bold text-gray-200" aria-label={t('Flechas')}>
      {kinds.map((k) => (
        <li key={k} className="inline-flex items-center gap-1">
          <Sample kind={k} /> {name[k]}
        </li>
      ))}
    </ul>
  )
}
