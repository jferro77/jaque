export const LEVELS = [
  { id: 1, name: 'Iniciación', min: 0, max: 800 },
  { id: 2, name: 'Club bajo', min: 800, max: 1200 },
  { id: 3, name: 'Club', min: 1200, max: 1600 },
  { id: 4, name: 'Avanzado', min: 1600, max: 2000 },
  { id: 5, name: 'Experto', min: 2000, max: Infinity },
] as const

export function levelForRating(rating: number) {
  return LEVELS.find((l) => rating >= l.min && rating < l.max) ?? LEVELS[0]
}
