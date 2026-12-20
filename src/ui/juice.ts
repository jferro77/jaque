import { buzz, hapticsEnabled, type BuzzKind } from '../lib/haptics'
import { soundEnabled } from './sound'
import { playSfx, type SfxName } from './sfx'
import { getTheme, type ThemeId } from './theme'

/**
 * Motor de feedback («jugosidad»): un único punto para el sonido, la vibración y la animación de cada evento de
 * juego. Respeta el modo de movimiento reducido (sin animaciones ni confeti) y los ajustes de sonido y vibración.
 *
 *   juice('correct', { el: tablero })      // acierto: ding + vibración + salto
 *   juice('combo', { combo: 3, el: chip }) // tercer acierto seguido: arpegio más agudo
 *   flyXp(boton, 15)                       // «+15 XP» vuela hasta la cabecera ([data-xp-target])
 */
export type JuiceEvent = 'tap' | 'correct' | 'wrong' | 'combo' | 'xp' | 'star' | 'level' | 'chest'
export type JuiceAnim = 'pop' | 'shake' | 'stamp' | 'flash' | 'bounce'

export interface JuiceEnv {
  sound: boolean
  haptics: boolean
  reducedMotion: boolean
  theme: ThemeId
}

export interface JuicePlan {
  sound: SfxName | null
  buzz: BuzzKind | null
  anim: JuiceAnim | null
  confetti: 'none' | 'small' | 'big'
}

/** Qué hace cada evento, sin ajustes ni tema aplicados. */
const BASE: Record<JuiceEvent, { sound: SfxName; buzz: BuzzKind | null; anim: JuiceAnim | null; confetti: JuicePlan['confetti'] }> = {
  tap: { sound: 'tap', buzz: null, anim: null, confetti: 'none' },
  correct: { sound: 'correct', buzz: 'success', anim: 'pop', confetti: 'none' },
  wrong: { sound: 'wrong', buzz: 'error', anim: 'shake', confetti: 'none' },
  combo: { sound: 'combo', buzz: 'light', anim: 'pop', confetti: 'none' },
  xp: { sound: 'xp', buzz: null, anim: 'pop', confetti: 'none' },
  star: { sound: 'star', buzz: 'light', anim: 'stamp', confetti: 'none' },
  level: { sound: 'level', buzz: 'heavy', anim: 'bounce', confetti: 'big' },
  chest: { sound: 'chest', buzz: 'heavy', anim: 'bounce', confetti: 'small' },
}

/** Plan de un evento según los ajustes. Puro (se prueba sin DOM). */
export function juicePlan(event: JuiceEvent, env: JuiceEnv): JuicePlan {
  const b = BASE[event]
  // La estrella se estampa en Cuaderno y destella en Arcade.
  const anim = b.anim === 'stamp' && env.theme === 'arcade' ? 'flash' : b.anim
  return {
    sound: env.sound ? b.sound : null,
    buzz: env.haptics ? b.buzz : null,
    anim: env.reducedMotion ? null : anim,
    confetti: env.reducedMotion ? 'none' : b.confetti,
  }
}

export const prefersReducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

const currentEnv = (): JuiceEnv => ({ sound: soundEnabled(), haptics: hapticsEnabled(), reducedMotion: prefersReducedMotion(), theme: getTheme() })

const KEYFRAMES: Record<JuiceAnim, { frames: Keyframe[]; ms: number; easing: string }> = {
  pop: { frames: [{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], ms: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' },
  shake: {
    frames: [0, -6, 6, -5, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    ms: 420,
    easing: 'cubic-bezier(.36,.07,.19,.97)',
  },
  stamp: {
    frames: [
      { transform: 'scale(2.2) rotate(-25deg)', opacity: 0 },
      { transform: 'scale(.9) rotate(4deg)', opacity: 1, offset: 0.55 },
      { transform: 'scale(1.06) rotate(-2deg)', offset: 0.75 },
      { transform: 'scale(1) rotate(0)', opacity: 1 },
    ],
    ms: 500,
    easing: 'cubic-bezier(.3,1.4,.5,1)',
  },
  flash: {
    frames: [
      { transform: 'scale(2.2)', opacity: 0, filter: 'brightness(4)' },
      { opacity: 1, offset: 0.4 },
      { transform: 'scale(1)', opacity: 1, filter: 'brightness(1)' },
    ],
    ms: 450,
    easing: 'cubic-bezier(.2,.8,.2,1)',
  },
  bounce: {
    frames: [
      { transform: 'scale(1) rotate(0)' },
      { transform: 'scale(1.18) rotate(-4deg)', offset: 0.3 },
      { transform: 'scale(.95) rotate(3deg)', offset: 0.6 },
      { transform: 'scale(1) rotate(0)' },
    ],
    ms: 600,
    easing: 'ease-out',
  },
}

/** Colores del confeti de cada tema: neón en Arcade, papeles de acuarela en Cuaderno. */
export const CONFETTI_COLORS: Record<ThemeId, string[]> = {
  arcade: ['#c6f432', '#ff3d9a', '#22e0ff', '#ffb31a', '#a77bff'],
  cuaderno: ['#e5643a', '#c74b7b', '#4f9fc2', '#f2b234', '#3f8a5f', '#8a55a8'],
}

/** Lanza confeti desde un elemento (o el centro de la pantalla). Carga `canvas-confetti` solo cuando hace falta. */
export async function confetti(size: 'small' | 'big' = 'big', from?: Element | null, theme = getTheme()) {
  if (prefersReducedMotion()) return
  const r = from?.getBoundingClientRect()
  const origin = r ? { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight } : { x: 0.5, y: 0.4 }
  try {
    const { default: shoot } = await import('canvas-confetti')
    void shoot({
      particleCount: size === 'big' ? 120 : 45,
      spread: size === 'big' ? 100 : 70,
      startVelocity: size === 'big' ? 45 : 30,
      origin,
      colors: CONFETTI_COLORS[theme],
      shapes: theme === 'cuaderno' ? ['square'] : ['square', 'circle'],
      scalar: theme === 'cuaderno' ? 1.2 : 0.9,
      gravity: theme === 'cuaderno' ? 0.8 : 1.1,
      disableForReducedMotion: true,
      zIndex: 1000,
    })
  } catch {
    // Sin canvas: no pasa nada.
  }
}

/** Dispara un evento: sonido, vibración y animación del elemento (si se da). */
export function juice(event: JuiceEvent, opts: { el?: Element | null; combo?: number } = {}) {
  const env = currentEnv()
  const plan = juicePlan(event, env)
  if (plan.sound) playSfx(plan.sound, env.theme, opts.combo)
  if (plan.buzz) void buzz(plan.buzz)
  if (plan.anim && opts.el && 'animate' in opts.el) {
    const k = KEYFRAMES[plan.anim]
    opts.el.animate(k.frames, { duration: k.ms, easing: k.easing })
  }
  if (plan.confetti !== 'none') void confetti(plan.confetti, opts.el, env.theme)
  return plan
}

/** Evento que emite la cabecera de XP cuando le llega un «+XP» volador. */
export const XP_LANDED = 'jaque:xp-landed'

/**
 * «+N XP» que sale de un elemento y vuela hasta el contador de XP de la cabecera (`[data-xp-target]`; si no hay,
 * sube y se desvanece). Al llegar, el destino salta y suena `xp`. Con movimiento reducido no vuela: solo avisa.
 */
export function flyXp(from: Element | null, amount: number) {
  const target = document.querySelector('[data-xp-target]')
  const done = () => {
    if (target) juice('xp', { el: target })
    window.dispatchEvent(new CustomEvent(XP_LANDED, { detail: amount }))
  }
  if (!from || prefersReducedMotion()) return done()
  const a = from.getBoundingClientRect()
  const chip = document.createElement('span')
  chip.className = 'xp-fly'
  chip.textContent = `+${amount} XP`
  chip.style.left = `${a.left + a.width / 2}px`
  chip.style.top = `${a.top + a.height / 2}px`
  document.body.append(chip)
  let dx = 0
  let dy = -70
  if (target) {
    const b = target.getBoundingClientRect()
    dx = b.left + b.width / 2 - (a.left + a.width / 2)
    dy = b.top + b.height / 2 - (a.top + a.height / 2)
  }
  const anim = chip.animate(
    [
      { transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%,-90%) scale(1.15)', opacity: 1, offset: 0.2 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.7)`, opacity: target ? 1 : 0 },
    ],
    { duration: 900, easing: 'cubic-bezier(.5,0,.75,.6)' },
  )
  anim.onfinish = () => {
    chip.remove()
    done()
  }
}
