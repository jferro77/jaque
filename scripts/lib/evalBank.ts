/** Partidas de referencia del banco de la revisión (`npm run eval:review`), su reparto y los dispositivos que se imitan. */
import { readFileSync } from 'node:fs'
import { analysisPlan, type AnalysisPlan, type DeviceInfo } from '../../src/lib/device.ts'
import type { MoveClass } from '../../src/lib/review.ts'

export interface RefGame {
  id: string
  white: { name: string; rating: number }
  black: { name: string; rating: number }
  timeClass: string
  pgn: string
  moves: string[]
  /** Clase de Chess.com de cada jugada, con los códigos de `CODE`. */
  labels: string[]
  /** Precisión de partida de Chess.com (API pública), si se conoce. */
  accuracy?: { white: number; black: number }
}
/** `tuning`: para ajustar umbrales. `exam`: la nota que vale. */
export type Group = 'tuning' | 'exam'
export type BankGame = RefGame & { group: Group }

/** 13 partidas propias (~1500) y 36 públicas ya revisadas en Chess.com (de ~320 a ~3450). */
const FILES = ['scripts/fixtures/chesscom-reviews.json', 'scripts/fixtures/chesscom-reviews-2.json']
const SPLIT = 'scripts/fixtures/eval-split.json'

export function loadBank(): BankGame[] {
  const split: Record<Group, string[]> = JSON.parse(readFileSync(SPLIT, 'utf8'))
  const games = FILES.flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).games as RefGame[])
  return games.map((g) => {
    const group = (['tuning', 'exam'] as const).find((k) => split[k].includes(g.id))
    if (!group) throw new Error(`La partida ${g.id} no está en ${SPLIT}: añádela al grupo de sus jugadores`)
    return { ...g, group }
  })
}

/** Código de la clase en los datos de Chess.com y en la línea base. */
export const CODE: Record<string, MoveClass> = {
  W: 'brilliant',
  R: 'great',
  C: 'tricky',
  T: 'book',
  B: 'best',
  X: 'excellent',
  G: 'good',
  I: 'inaccuracy',
  E: 'mistake',
  O: 'miss',
  Z: 'blunder',
  F: 'forced',
}
export const LETTER = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k])) as Record<MoveClass, string>

/** `banco`: prof. 16, 3 líneas y sin topes (caché compartida con los demás scripts). Los otros, como la app. */
export type ProfileId = 'banco' | 'ordenador' | 'movil' | 'baja'
export const APP_PROFILES: ProfileId[] = ['ordenador', 'movil', 'baja']

/**
 * Nodos por milisegundo de un motor del ordenador donde se fijó la línea base, con los 6 de la app a la vez.
 * Los topes de la app son de tiempo; aquí se pasan a nodos para que el resultado sea siempre el mismo, aunque el
 * equipo vaya cargado, y para poder imitar aparatos más lentos.
 */
export const DESKTOP_NODES_PER_MS = 550

export interface Profile {
  id: ProfileId
  name: string
  device?: DeviceInfo
  /** Cuántas veces más lento que el ordenador. */
  slowdown: number
}
export const PROFILES: Record<ProfileId, Profile> = {
  banco: { id: 'banco', name: 'Banco (prof. 16, 3 líneas, sin topes)', slowdown: 1 },
  ordenador: { id: 'ordenador', name: 'Ordenador', device: { cores: 16, memoryGB: 8, mobile: false }, slowdown: 1 },
  // Poco F3: prof. 12 ≈ 102 ms por posición, frente a 32 ms en el ordenador (medidas de `lib/device.ts`).
  movil: { id: 'movil', name: 'Móvil', device: { cores: 8, memoryGB: 4, mobile: true }, slowdown: 3.2 },
  // Sin aparato con el que medir: se supone la mitad de rápido que el Poco F3.
  baja: { id: 'baja', name: 'Gama baja', device: { cores: 4, memoryGB: 2, mobile: true }, slowdown: 6.4 },
}

export interface AppPlan extends AnalysisPlan {
  /** Topes en nodos equivalentes a los de tiempo. */
  baseNodes?: number
  deepNodes: number
}
export function appPlan(p: Profile): AppPlan {
  const plan = analysisPlan(p.device!)
  const nodes = (ms: number) => Math.round((ms * DESKTOP_NODES_PER_MS) / p.slowdown)
  return { ...plan, baseNodes: plan.baseMs === undefined ? undefined : nodes(plan.baseMs), deepNodes: nodes(plan.deepMs) }
}
