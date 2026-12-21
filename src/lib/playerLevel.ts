import { tk } from '../i18n/index.ts'

/**
 * Diversión F7: niveles de jugador por XP total (lógica pura). El XP nunca se pierde, así que el nivel solo sube.
 * Cada nivel pide un poco más que el anterior: del n al n+1 hacen falta `100 + 25·(n−1)` XP
 * (nivel 2 a los 100 XP, nivel 10 a los 1 800, nivel 30 a los 13 050).
 * Cada 5 niveles cambia el tramo: nombre y emblema (una pieza que va creciendo hasta el rey; luego «Leyenda»).
 */

export interface LevelTier {
  id: 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king' | 'legend'
  /** Nombre del tramo (pasar por `t()` al mostrarlo). */
  name: string
  /** Glifo del emblema. */
  glyph: string
  /** Color del emblema (token). */
  color: string
  /** Primer nivel del tramo. */
  from: number
}

export const TIERS: readonly LevelTier[] = [
  { id: 'pawn', name: tk('Peón'), glyph: '♟', color: 'var(--color-openings)', from: 1 },
  { id: 'knight', name: tk('Caballo'), glyph: '♞', color: 'var(--color-tactics)', from: 6 },
  { id: 'bishop', name: tk('Alfil'), glyph: '♝', color: 'var(--color-calc)', from: 11 },
  { id: 'rook', name: tk('Torre'), glyph: '♜', color: 'var(--color-strategy)', from: 16 },
  { id: 'queen', name: tk('Dama'), glyph: '♛', color: 'var(--color-endgames)', from: 21 },
  { id: 'king', name: tk('Rey'), glyph: '♚', color: 'var(--color-gold)', from: 26 },
  { id: 'legend', name: tk('Leyenda'), glyph: '★', color: 'var(--color-brand)', from: 31 },
]

/** XP para pasar del nivel `n` al `n+1`. */
export const levelStep = (n: number) => 100 + 25 * (n - 1)

/** XP total con el que se llega al nivel `n` (nivel 1 = 0). */
export function xpForLevel(n: number): number {
  const k = Math.max(0, Math.floor(n) - 1)
  // Σ_{i=1..k} (100 + 25(i−1)) = 100k + 25·k(k−1)/2
  return 100 * k + (25 * k * (k - 1)) / 2
}

export function tierOf(level: number): LevelTier {
  let out = TIERS[0]
  for (const tr of TIERS) if (level >= tr.from) out = tr
  return out
}

export interface LevelInfo {
  level: number
  tier: LevelTier
  /** XP ganado dentro del nivel actual. */
  into: number
  /** XP que pide el nivel actual entero. */
  need: number
  /** 0–1 dentro del nivel. */
  progress: number
  /** XP total con el que se llega al siguiente nivel. */
  nextAt: number
}

export function levelFor(totalXp: number): LevelInfo {
  const xp = Math.max(0, totalXp)
  // Primera aproximación con la fórmula cerrada y ajuste por si el redondeo se pasa.
  // xpForLevel(k+1) = 12,5k² + 87,5k
  let level = Math.max(1, Math.floor((-87.5 + Math.sqrt(87.5 * 87.5 + 50 * xp)) / 25) + 1)
  while (level > 1 && xpForLevel(level) > xp) level--
  while (xpForLevel(level + 1) <= xp) level++
  const start = xpForLevel(level)
  const need = levelStep(level)
  return { level, tier: tierOf(level), into: xp - start, need, progress: (xp - start) / need, nextAt: start + need }
}

/** Niveles que se han subido al pasar de `before` a `after` XP (vacío si ninguno). */
export function levelsGained(before: number, after: number): number[] {
  const a = levelFor(before).level
  const b = levelFor(after).level
  return Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i + 1)
}
