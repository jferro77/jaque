import Icon from '../../ui/Icon'
import type { MoveStat, Wdl } from '../../lib/explorer'
import { t } from '../../i18n'

/** Texto para lectores de pantalla y la ayuda flotante. */
const wdlText = (s: Wdl) => t('ganas {w} %, tablas {d} %, pierdes {l} %', { w: s.win, d: s.draw, l: s.loss })

/** Barra compacta de victorias (verde), tablas (gris) y derrotas (rosa), vista por quien estudia la línea. */
export function WdlBar({ stat, className = '' }: { stat: Wdl; className?: string }) {
  // Colores fijos (no invierten en el tema claro) con texto oscuro fijo: ≥ 4,5:1 en ambos temas.
  const seg = (v: number, cls: string) =>
    v > 0 && (
      <span className={`grid place-items-center text-[#14121f] ${cls}`} style={{ width: `${v}%` }}>
        {v >= 22 && <span className="figure text-xs font-black leading-none">{v}</span>}
      </span>
    )
  return (
    <span className={`flex h-[18px] min-w-20 flex-1 overflow-hidden rounded-full bg-gray-700 ${className}`} aria-hidden>
      {seg(stat.win, 'bg-[#4ade80]')}
      {seg(stat.draw, 'bg-[#a39cc0]')}
      {seg(stat.loss, 'bg-[#ff4d94]')}
    </span>
  )
}

/**
 * NEW-015: cómo les va a las personas de tu franja con esta jugada y, si no es la favorita, cuál juegan más.
 * `label`: la jugada («2…Cc6»); `topLabel`: la más jugada en la misma posición.
 */
export function HumanStat({ stat, label, topLabel, band }: { stat: MoveStat; label: string; topLabel: string; band: [number, number] }) {
  const full = t('{move}: {wdl} ({n} partidas de {lo}–{hi}).', { move: label, wdl: wdlText(stat), n: stat.n, lo: band[0], hi: band[1] })
  const top = stat.isTop ? t('Es la más jugada.') : t('La más jugada: {move}.', { move: topLabel })
  return (
    <div className="flex items-center gap-2 text-sm" role="img" aria-label={`${full} ${top}`} title={`${full} ${top}`} data-testid="human-stat">
      <Icon name="swords" size={16} className="shrink-0 text-gray-400" />
      <span className="figure shrink-0 font-bold">{label}</span>
      <WdlBar stat={stat} />
      <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${stat.isTop ? 'bg-[#c6f432] text-gray-900' : 'bg-gray-800 text-gray-200'}`}>
        <Icon name="crown" size={12} />
        {stat.isTop ? t('Favorita') : topLabel}
      </span>
    </div>
  )
}
