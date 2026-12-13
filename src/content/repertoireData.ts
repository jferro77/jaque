import type { RepOption, RepSlot } from '../lib/repertoire.ts'

/** Datos de los repertorios (≈140 KB): solo los cargan las vistas que los usan. Ver repertoires.ts. */
const modules = import.meta.glob<RepOption>('./repertoires/*.json', { eager: true, import: 'default' })
const ORDER: RepSlot[] = ['white', 'vsE4', 'vsD4']

export const REPERTOIRES: (RepOption & { san: string })[] = Object.values(modules)
  .sort((a, b) => a.level - b.level || ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot) || a.id.localeCompare(b.id))
  .map((o) => ({ ...o, san: o.lines[0].san }))

export function optionsFor(level: number, slot: RepSlot) {
  return REPERTOIRES.filter((o) => o.level === level && o.slot === slot)
}
