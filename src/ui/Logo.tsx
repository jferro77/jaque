/** Marca de Jaque: rey blanco sobre cobalto con el punto coral del jaque. Misma geometría que los iconos de la PWA. */
const LOGO_PATHS = {
  king: 'M240 84h32v22h24v28h-24v28c48 6 84 42 84 88 0 18-6 34-14 44H170c-8-10-14-26-14-44 0-46 36-82 84-88v-28h-24v-28h24zM178 302h156a10 10 0 0 1 0 22H178a10 10 0 0 1 0-22zM194 334h124l20 62H174z',
  base: 'M164 400h184a14 14 0 0 1 14 14v8a14 14 0 0 1-14 14H164a14 14 0 0 1-14-14v-8a14 14 0 0 1 14-14z',
}

export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <rect width="512" height="512" rx="120" fill="#2f43d0" />
      <path d={LOGO_PATHS.king} fill="#fff" />
      <path d={LOGO_PATHS.base} fill="#fff" />
      <circle cx="378" cy="138" r="40" fill="#ff6a4a" />
    </svg>
  )
}
