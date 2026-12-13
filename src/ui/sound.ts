/** Sonido de las jugadas, sintetizado (sin ficheros de audio). Se puede apagar en Cuenta. */
const KEY = 'jaque:sound'

export const soundEnabled = () => localStorage.getItem(KEY) !== 'off'
export const setSoundEnabled = (on: boolean) => (on ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, 'off'))

let ctx: AudioContext | null = null

/** Un «toc» corto de madera; más grave si hay captura. */
export function moveSound(capture = false) {
  // El navegador solo deja sonar después de que el usuario haya tocado la página.
  if (!soundEnabled() || typeof AudioContext === 'undefined' || navigator.userActivation?.hasBeenActive === false) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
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
