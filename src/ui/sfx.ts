import { audio } from './sound'
import type { ThemeId } from './theme'

/**
 * Efectos de sonido de recompensa, sintetizados con Web Audio (sin ficheros ni licencias).
 * Cada efecto es una secuencia de notas; el timbre depende del tema: Arcade suena a recreativa (onda cuadrada,
 * seca) y Cuaderno a marimba (seno/triángulo, más suave).
 */
export type SfxName = 'tap' | 'correct' | 'wrong' | 'combo' | 'xp' | 'star' | 'level' | 'chest'

export interface Note {
  /** Frecuencia en Hz. */
  f: number
  /** Inicio en segundos desde el disparo. */
  at: number
  /** Duración en segundos. */
  dur: number
  /** Volumen 0–1 (antes del volumen general). */
  vol?: number
  /** Deslizamiento hasta esta frecuencia (Hz). */
  to?: number
}

const C5 = 523.25
const E5 = 659.25
const G5 = 783.99
const C6 = 1046.5
const E6 = 1318.5
const G6 = 1568

/** Escala mayor ascendente para el combo: cada acierto seguido sube un tono (tope en ×8). */
const COMBO_STEPS = [C5, 587.33, E5, 698.46, G5, 880, 987.77, C6]

/** Notas de un efecto. `level` (combo) sube el tono del combo. Pura: se prueba sin audio. */
export function sfxNotes(name: SfxName, level = 1): Note[] {
  switch (name) {
    case 'tap':
      return [{ f: 880, at: 0, dur: 0.04, vol: 0.35 }]
    case 'correct':
      return [
        { f: E5, at: 0, dur: 0.09 },
        { f: C6, at: 0.08, dur: 0.18 },
      ]
    case 'wrong':
      // Suave y grave: informa, no castiga.
      return [{ f: 220, at: 0, dur: 0.18, vol: 0.5, to: 165 }]
    case 'combo': {
      const i = Math.min(COMBO_STEPS.length - 1, Math.max(0, level - 2))
      const f = COMBO_STEPS[i]
      return [
        { f, at: 0, dur: 0.07 },
        { f: f * 1.5, at: 0.06, dur: 0.07 },
        { f: f * 2, at: 0.12, dur: 0.16 },
      ]
    }
    case 'xp':
      return [{ f: 1760, at: 0, dur: 0.05, vol: 0.3 }]
    case 'star':
      return [
        { f: G5, at: 0, dur: 0.08 },
        { f: G6, at: 0.07, dur: 0.3, vol: 0.6 },
      ]
    case 'level':
      return [
        { f: C5, at: 0, dur: 0.1 },
        { f: E5, at: 0.1, dur: 0.1 },
        { f: G5, at: 0.2, dur: 0.1 },
        { f: C6, at: 0.3, dur: 0.38 },
        { f: E6, at: 0.3, dur: 0.38, vol: 0.4 },
      ]
    case 'chest':
      return [
        { f: 140, at: 0, dur: 0.12, vol: 0.8, to: 70 },
        { f: C6, at: 0.14, dur: 0.08, vol: 0.5 },
        { f: E6, at: 0.2, dur: 0.08, vol: 0.5 },
        { f: G6, at: 0.26, dur: 0.24, vol: 0.5 },
      ]
  }
}

/** Reproduce un efecto (si el sonido está activado y el navegador lo permite). */
export function playSfx(name: SfxName, theme: ThemeId, level = 1) {
  const ctx = audio()
  if (!ctx) return
  try {
    const t0 = ctx.currentTime + 0.01
    const master = ctx.createGain()
    master.gain.value = theme === 'arcade' ? 0.09 : 0.2
    master.connect(ctx.destination)
    for (const n of sfxNotes(name, level)) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = name === 'wrong' || name === 'chest' ? 'triangle' : theme === 'arcade' ? 'square' : 'sine'
      osc.frequency.setValueAtTime(n.f, t0 + n.at)
      if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, t0 + n.at + n.dur)
      const v = n.vol ?? 1
      gain.gain.setValueAtTime(0.0001, t0 + n.at)
      gain.gain.exponentialRampToValueAtTime(v, t0 + n.at + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.at + n.dur)
      osc.connect(gain).connect(master)
      osc.start(t0 + n.at)
      osc.stop(t0 + n.at + n.dur + 0.02)
    }
  } catch {
    // Sin audio disponible: no pasa nada.
  }
}
