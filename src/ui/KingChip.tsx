/** Ficha cuadrada con un rey del color que mueve (para «Juegan las blancas/negras»). */
export default function KingChip({ color }: { color: 'white' | 'black' }) {
  const white = color === 'white'
  return (
    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[9px] border-2 border-gray-500 ${white ? 'bg-[#3d4256]' : 'bg-[#e9eaf1]'}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" fill={white ? '#fff' : '#161927'}>
        <path d="M11 2h2v2h2v2h-2v2.3c.6-.8 1.700-1.300 3-1.3 2.500 0 4.500 1.900 4.500 4.300 0 1.900-1.300 3.500-3 4.700l.5 3H6l.5-3c-1.700-1.2-3-2.800-3-4.700C3.500 8.900 5.500 7 8 7c1.300 0 2.400.5 3 1.300V6H9V4h2zM5.500 20h13v2h-13z" />
      </svg>
    </span>
  )
}
