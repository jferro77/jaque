/** Sonidos sintetizados (sin ficheros de audio): jugadas y efectos del kit de juego. Se pueden apagar en Ajustes. */
const KEY = 'jaque:sound'

export const soundEnabled = () => localStorage.getItem(KEY) !== 'off'
export const setSoundEnabled = (on: boolean) => (on ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, 'off'))

let ctx: AudioContext | null = null

/**
 * Contexto de audio listo para sonar, o `null` si el sonido está apagado, no hay Web Audio o el usuario aún no ha
 * tocado la página (el navegador no deja sonar antes).
 */
export function audio(): AudioContext | null {
  if (!soundEnabled() || typeof AudioContext === 'undefined' || navigator.userActivation?.hasBeenActive === false) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

/** Un «toc» corto de madera; más grave si hay captura. */
export function moveSound(capture = false) {
  const ctx = audio()
  if (!ctx) return
  try {
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(capture ? 190 : 320, t)
    osc.frequency.exponentialRampToValueAtTime(capture ? 70 : 120, t + 0.08)
    gain.gain.setValueAtTime(0.22, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.11)
  } catch {
    // Sin audio disponible: no pasa nada.
  }
}
