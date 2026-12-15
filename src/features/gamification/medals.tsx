import type { Achievement } from '../../lib/achievements'
import Icon from '../../ui/Icon'
import { medalIcon, tierOf } from './medalLook'

/** Bronce, plata, oro, platino y diamante según el escalón del logro. */
const TIER = [
  'from-[#e7a36a] to-[#9c5a2b]',
  'from-[#eef1f6] to-[#9aa3b5]',
  'from-[#ffe17a] to-[#d99a12]',
  'from-[#b9f3ff] to-[#4fa8c9]',
  'from-[#e6c8ff] to-[#8a4fe0]',
]

/** Medalla: metal según el escalón y glifo de la familia. Bloqueada, anillo de progreso y candado. */
export function Medal({ a, at, p = 0, size = 64 }: { a: Achievement; at?: number; p?: number; size?: number }) {
  const r = 46
  const c = 2 * Math.PI * r
  const metal = TIER[tierOf(a)] ?? TIER[0]
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      {!at && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-gray-700)" strokeWidth="6" />
          {p > 0 && <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-brand)" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} />}
        </svg>
      )}
      <span
        className={`relative grid place-items-center rounded-full ${at ? `bg-gradient-to-br ${metal} text-[#14121f] shadow-[inset_0_-3px_0_rgb(0_0_0/0.2),0_3px_8px_rgb(0_0_0/0.25)]` : 'bg-gray-900 text-gray-400'}`}
        style={{ width: size * 0.78, height: size * 0.78 }}
      >
        {/* Bloqueada: se intuye el metal que tendrá, para distinguir unas de otras. */}
        {!at && <span className={`absolute inset-0 rounded-full bg-gradient-to-br opacity-35 ${metal}`} />}
        <span className="relative" aria-hidden="true">
          <Icon name={medalIcon(a)} size={Math.round(size * 0.4)} />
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
