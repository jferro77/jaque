/** Iconos propios (trazo de 1,8 px sobre rejilla de 24). Decorativos salvo que se pase `label`. */
const PATHS = {
  home: 'M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z',
  lessons: 'M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0zM12 5.5V19',
  puzzles:
    'M9 4h6v3.2a1.8 1.8 0 1 0 0 3.6V14h-3.2a1.8 1.8 0 1 1-3.6 0H5v-3.2a1.8 1.8 0 1 0 0-3.6V4zM5 14v6h14v-6M19 7.2V4h-4',
  openings:
    'M12 21.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM5.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM12 16.500V13L6.800 7.400M12 13l5.200-5.600',
  games: 'M4 19V5M4 19h16M8 15l3.5-4 3 2.5L20 7',
  analysis: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.3 15.3 20 20M8 10.5h5M10.5 8v5',
  progress: 'M12 21c4 0 7-2.8 7-6.8 0-3.6-2.4-5.3-3.6-8.2-.6 2-1.6 3-2.9 3.4C12.8 6.6 11 4.6 9 3c.2 3-2.2 5-3.3 7.2A7.3 7.3 0 0 0 5 14.2C5 18.2 8 21 12 21z',
  account: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5',
  more: 'M5 4.5h5v5H5zM14 4.5h5v5h-5zM5 14.5h5v5H5zM14 14.5h5v5h-5z',
  flame: 'M12 21c4 0 7-2.8 7-6.8 0-3.6-2.4-5.3-3.6-8.2-.6 2-1.6 3-2.9 3.4C12.8 6.6 11 4.6 9 3c.2 3-2.2 5-3.3 7.2A7.3 7.3 0 0 0 5 14.2C5 18.2 8 21 12 21z',
  snow: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5',
  clock: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M10 2.5h4',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12h.01',
  calendar: 'M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10h16M8 3.5V7M16 3.5V7',
  diamond: 'M7 4h10l4 5-9 11L3 9zM3 9h18M10 4 8.5 9l3.5 11 3.5-11L14 4',
  check: 'M5 12.5 10 17 19 7',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6 6 18',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  contrast: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v18M12 8h4.5M12 12h6M12 16h4.5',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  cloud: 'M7 18h10.5a4 4 0 0 0 .6-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z',
  knight:
    'M8 20h9M9 20c0-3 1.5-4.5 3-6.5-1.6.3-3 .2-4.3-.6L6.5 11c1.6-1.4 2.9-3.3 3.5-5.8L11 3l1.3 2C16 5.8 18 9 18 13.5V20',
  mail: 'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM3.5 7l8.5 6.5L20.5 7',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  star: 'M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M9.5 17h5',
  lock: 'M6.5 11h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  play: 'M8 5.5v13l10-6.5z',
  pause: 'M9 5.5v13M15 5.5v13',
  prev: 'M14.5 5.5 8 12l6.5 6.5',
  next: 'M9.5 5.5 16 12l-6.5 6.5',
  first: 'M17.5 5.5 11 12l6.5 6.5M6.5 5.5v13',
  last: 'M6.5 5.5 13 12l-6.5 6.5M17.5 5.5v13',
  trash: 'M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l.8 12.6a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12.6M10 10.5v6M14 10.5v6',
  download: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14',
  upload: 'M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14',
  refresh: 'M19.5 12a7.5 7.5 0 0 1-13.3 4.8M4.5 12a7.5 7.5 0 0 1 13.3-4.8M18 3.5v4h-4M6 20.5v-4h4',
  // Pilares del temario (6b): sustituyen a los emojis ⚔️🧠👑🏰⚡
  swords: 'M19.5 4.5 9.5 14.5M4.5 4.5l10 10M7 12l5 5M17 12l-5 5M8.5 15.5l-4 4M15.5 15.5l4 4',
  branches: 'M6 20v-5.5M6 14.5 12 9M6 14.5l6 2M12 9l6-4.5M12 9l6 1.5M12 16.5l6 3M6 20h.01',
  crown: 'M4 19h16M5 16 3.5 7.5l5 3.5L12 4.5l3.5 6.5 5-3.5L19 16z',
  rook: 'M6 20.5h12M7.5 20.5 8.5 11h7l1 9.5M7 11V4.5h2.5v2H11v-2h2v2h1.5v-2H17V11',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  bolt: 'M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6z',
  // Fase 6c: pista, ver solución, corazón (vidas) y libro abierto
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.3 15.3 20 20',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
} as const

export type IconName = keyof typeof PATHS

export default function Icon({ name, size = 22, label, className }: { name: IconName; size?: number; label?: string; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
