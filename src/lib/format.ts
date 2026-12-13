/** Formatos de fecha y ritmo para la interfaz. */

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

/** «hace 5 min», «hace 3 h», «ayer», «hace 4 días» o la fecha. */
export function timeAgo(ts: number, now = Date.now()): string {
  const d = now - ts
  if (d < MIN) return 'ahora'
  if (d < HOUR) return `hace ${Math.floor(d / MIN)} min`
  if (d < DAY) return `hace ${Math.floor(d / HOUR)} h`
  const days = Math.floor(d / DAY)
  if (days === 1) return 'ayer'
  if (days < 7) return `hace ${days} días`
  const date = new Date(ts)
  const sameYear = date.getFullYear() === new Date(now).getFullYear()
  return date.toLocaleDateString('es', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })
}

export const SPEED_NAMES: Record<string, string> = {
  ultraBullet: 'Ultrabullet',
  bullet: 'Bullet',
  blitz: 'Blitz',
  rapid: 'Rápida',
  classical: 'Clásica',
  correspondence: 'Correspondencia',
  daily: 'Diaria',
}

export const speedName = (s: string) => SPEED_NAMES[s] ?? (s ? s[0].toUpperCase() + s.slice(1) : '')

/** Número con coma decimal española: `84.55` → «84,6». */
export const decimal = (n: number, digits = 1) => n.toFixed(digits).replace('.', ',')

/** Porcentaje (el valor ya va de 0 a 100): «84,6 %». */
export const percent = (n: number, digits = 1) => `${decimal(n, digits)} %`
