import RichIcon from './RichIcon'

/** Ficha cuadrada con un rey del color que mueve (para «Juegan las blancas/negras»). */
export default function KingChip({ color }: { color: 'white' | 'black' }) {
  const white = color === 'white'
  return (
    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[9px] border-2 border-gray-500 ${white ? 'bg-[#3d4256]' : 'bg-[#e9eaf1]'}`} aria-hidden="true">
      <RichIcon name="king" color={white ? '#f4f2ea' : '#2a2638'} size={24} />
    </span>
  )
}
