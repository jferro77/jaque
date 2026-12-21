import { tk } from '../i18n/index.ts'

/**
 * Diversión F7: desbloqueables cosméticos (lógica pura). Se ganan jugando, por hitos (nivel, lecciones, racha,
 * puzzles, logros…), nunca se compran ni salen al azar: cada uno dice desde el principio qué pide.
 *
 * Se guardan en el ajuste sincronizado `collection` (`CollectionSave`): lo desbloqueado (con la fecha de la primera
 * vez) y lo equipado. La fusión entre dispositivos (`mergeCollection`) junta lo desbloqueado y se queda con lo
 * equipado más reciente.
 */

export type ItemKind = 'board' | 'pieces' | 'coach' | 'frame'
export const KINDS: readonly ItemKind[] = ['board', 'pieces', 'coach', 'frame']

/** Estadísticas que pueden pedir los desbloqueables (salen de `GamiStats` y del nivel). */
export interface CollectStats {
  level: number
  lessonsCompleted: number
  longestStreak: number
  puzzlesSolved: number
  goalDays: number
  achievements: number
  freezesUsed: number
  openingLines: number
}

export interface Need {
  stat: keyof CollectStats
  goal: number
}

export interface Item {
  /** `<tipo>:<nombre>`, único. */
  id: string
  kind: ItemKind
  /** Valor que se aplica (atributo `data-board`, `data-pieces`, accesorio o marco). */
  value: string
  /** Nombre (pasar por `t()`). */
  name: string
  /** Sin `need`: de serie. */
  need?: Need
  /** Tablero: colores de las casillas (vacío = los del tema). */
  light?: string
  dark?: string
}

const it = (kind: ItemKind, value: string, name: string, need?: Need, colors?: [string, string]): Item => ({
  id: `${kind}:${value}`,
  kind,
  value,
  name,
  ...(need ? { need } : {}),
  ...(colors ? { light: colors[0], dark: colors[1] } : {}),
})

export const ITEMS: readonly Item[] = [
  // Tableros: los cuatro de antes siguen de serie (nadie pierde lo que ya tenía).
  it('board', 'night', tk('Del tema')),
  it('board', 'slate', tk('Pizarra'), undefined, ['#e9eaf1', '#8796c4']),
  it('board', 'wood', tk('Madera'), undefined, ['#edd6b0', '#a97a52']),
  it('board', 'sea', tk('Mar'), undefined, ['#e3f0ee', '#5f9ea0']),
  it('board', 'mint', tk('Menta'), { stat: 'level', goal: 2 }, ['#e6f4e1', '#6fae8a']),
  it('board', 'marble', tk('Mármol'), { stat: 'lessonsCompleted', goal: 5 }, ['#f1efea', '#9c968e']),
  it('board', 'coral', tk('Coral'), { stat: 'puzzlesSolved', goal: 50 }, ['#fbe3d6', '#d9785b']),
  it('board', 'midnight', tk('Medianoche'), { stat: 'longestStreak', goal: 7 }, ['#a9b8e6', '#3a4a86']),
  it('board', 'ice', tk('Hielo'), { stat: 'freezesUsed', goal: 1 }, ['#eef8fc', '#86bfd8']),
  it('board', 'tournament', tk('Torneo'), { stat: 'level', goal: 10 }, ['#eeeed2', '#769656']),
  it('board', 'royal', tk('Púrpura real'), { stat: 'achievements', goal: 15 }, ['#e9def8', '#7f5bb8']),
  it('board', 'gold', tk('Oro'), { stat: 'level', goal: 20 }, ['#f8e9b5', '#c2932a']),
  // Piezas: el mismo dibujo con otro acabado (filtros), sin descargar nada.
  it('pieces', 'classic', tk('Clásicas')),
  it('pieces', 'neon', tk('Neón'), { stat: 'level', goal: 3 }),
  it('pieces', 'ink', tk('Tinta'), { stat: 'lessonsCompleted', goal: 10 }),
  it('pieces', 'ocean', tk('Océano'), { stat: 'openingLines', goal: 20 }),
  it('pieces', 'rose', tk('Rubí'), { stat: 'goalDays', goal: 10 }),
  it('pieces', 'gold', tk('Oro y bronce'), { stat: 'level', goal: 15 }),
  // Atuendo del entrenador.
  it('coach', 'none', tk('Sin nada')),
  it('coach', 'bow', tk('Pajarita'), { stat: 'level', goal: 4 }),
  it('coach', 'party', tk('Gorro de fiesta'), { stat: 'longestStreak', goal: 3 }),
  it('coach', 'grad', tk('Birrete'), { stat: 'lessonsCompleted', goal: 20 }),
  it('coach', 'medal', tk('Medalla'), { stat: 'puzzlesSolved', goal: 200 }),
  it('coach', 'crown', tk('Corona'), { stat: 'level', goal: 12 }),
  // Marco del emblema de jugador.
  it('frame', 'none', tk('Sencillo')),
  it('frame', 'silver', tk('Plata'), { stat: 'level', goal: 5 }),
  it('frame', 'laurel', tk('Laurel'), { stat: 'achievements', goal: 10 }),
  it('frame', 'gold', tk('Oro'), { stat: 'level', goal: 12 }),
  it('frame', 'flame', tk('Llama'), { stat: 'longestStreak', goal: 30 }),
  it('frame', 'diamond', tk('Diamante'), { stat: 'level', goal: 25 }),
]

export const itemById = (id: string) => ITEMS.find((i) => i.id === id)
export const itemsOf = (kind: ItemKind) => ITEMS.filter((i) => i.kind === kind)
/** Lo que se lleva puesto si no se ha elegido nada. */
export const DEFAULTS: Record<ItemKind, string> = { board: 'night', pieces: 'classic', coach: 'none', frame: 'none' }

/** Progreso 0–1 hacia un desbloqueable (1 = conseguido o de serie). */
export function itemProgress(item: Item, s: CollectStats): number {
  if (!item.need) return 1
  return Math.min(1, s[item.need.stat] / item.need.goal)
}

export const earned = (item: Item, s: CollectStats) => itemProgress(item, s) >= 1

export interface CollectionSave {
  /** id → ms de la primera vez que se desbloqueó. */
  unlocked: Record<string, number>
  equipped: Record<ItemKind, string>
  /** Cuándo se cambió lo equipado (ms), para quedarse con lo último entre dispositivos. */
  equippedAt: number
}

export const emptyCollection = (): CollectionSave => ({ unlocked: {}, equipped: { ...DEFAULTS }, equippedAt: 0 })

/** ¿Lo tiene? De serie, guardado o ya cumplido (aunque aún no se haya guardado). */
export function owns(save: CollectionSave, item: Item, s?: CollectStats): boolean {
  return !item.need || item.id in save.unlocked || (!!s && earned(item, s))
}

/** Desbloqueables que se cumplen ahora y aún no estaban guardados (los de serie no cuentan). */
export function newlyEarned(save: CollectionSave, s: CollectStats): Item[] {
  return ITEMS.filter((i) => i.need && !(i.id in save.unlocked) && earned(i, s))
}

/** Lo que falta por conseguir, de más cerca a más lejos (para «siguiente premio»). */
export function nextItems(save: CollectionSave, s: CollectStats): Item[] {
  return ITEMS.filter((i) => !owns(save, i, s)).sort((a, b) => itemProgress(b, s) - itemProgress(a, s))
}

/** Siguiente desbloqueable por nivel a partir de `level` (para «en el nivel N: …»). */
export function nextByLevel(level: number): Item | undefined {
  return ITEMS.filter((i) => i.need?.stat === 'level' && i.need.goal > level).sort((a, b) => a.need!.goal - b.need!.goal)[0]
}

/** Lo equipado de un tipo, si es válido (si no, lo de serie). */
export function equippedOf(save: CollectionSave, kind: ItemKind): string {
  const v = save.equipped?.[kind]
  return ITEMS.some((i) => i.kind === kind && i.value === v) ? v : DEFAULTS[kind]
}

/** Normaliza lo leído (de la base de datos o de otro dispositivo). */
export function reviveCollection(v: unknown): CollectionSave {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<CollectionSave>
  const unlocked: Record<string, number> = {}
  for (const [k, at] of Object.entries(o.unlocked ?? {})) if (typeof at === 'number') unlocked[k] = at
  const equipped = { ...DEFAULTS }
  for (const k of KINDS) if (typeof o.equipped?.[k] === 'string') equipped[k] = o.equipped[k]
  return { unlocked, equipped, equippedAt: typeof o.equippedAt === 'number' ? o.equippedAt : 0 }
}

/**
 * Fusión conmutativa: lo desbloqueado se junta (con la primera fecha) y lo equipado es lo del lado que lo cambió
 * más tarde (empate: el de JSON menor, para que los dos dispositivos lleguen a lo mismo).
 */
export function mergeCollection(a: CollectionSave, b: CollectionSave): CollectionSave {
  const unlocked: Record<string, number> = { ...a.unlocked }
  for (const [k, at] of Object.entries(b.unlocked)) unlocked[k] = k in unlocked ? Math.min(unlocked[k], at) : at
  let win = a
  if (a.equippedAt !== b.equippedAt) win = a.equippedAt > b.equippedAt ? a : b
  else win = JSON.stringify(KINDS.map((k) => a.equipped[k])) <= JSON.stringify(KINDS.map((k) => b.equipped[k])) ? a : b
  return { unlocked, equipped: { ...win.equipped }, equippedAt: win.equippedAt }
}
