import { describe, expect, it } from 'vitest'
import { juicePlan, type JuiceEnv, type JuiceEvent } from './juice'
import { sfxNotes, type SfxName } from './sfx'
import { tweenValue } from './tween'

const ALL: JuiceEvent[] = ['tap', 'correct', 'wrong', 'combo', 'xp', 'star', 'level', 'chest']
const ON: JuiceEnv = { sound: true, haptics: true, reducedMotion: false, theme: 'arcade' }

describe('motor de feedback', () => {
  it('cada evento tiene sonido y cada sonido tiene notas', () => {
    for (const e of ALL) {
      const p = juicePlan(e, ON)
      expect(p.sound).not.toBeNull()
      expect(sfxNotes(p.sound as SfxName).length).toBeGreaterThan(0)
    }
  })
  it('acierto y fallo se distinguen en sonido, vibración y animación', () => {
    const ok = juicePlan('correct', ON)
    const bad = juicePlan('wrong', ON)
    expect(ok.sound).not.toBe(bad.sound)
    expect(ok.buzz).toBe('success')
    expect(bad.buzz).toBe('error')
    expect(bad.anim).toBe('shake')
  })
  it('respeta los ajustes de silencio y de vibración', () => {
    for (const e of ALL) {
      const p = juicePlan(e, { ...ON, sound: false, haptics: false })
      expect(p.sound).toBeNull()
      expect(p.buzz).toBeNull()
    }
  })
  it('con movimiento reducido no hay animaciones ni confeti, pero sí sonido', () => {
    for (const e of ALL) {
      const p = juicePlan(e, { ...ON, reducedMotion: true })
      expect(p.anim).toBeNull()
      expect(p.confetti).toBe('none')
      expect(p.sound).not.toBeNull()
    }
  })
  it('subir de nivel lanza confeti grande; la estrella se estampa en Cuaderno y destella en Arcade', () => {
    expect(juicePlan('level', ON).confetti).toBe('big')
    expect(juicePlan('star', ON).anim).toBe('flash')
    expect(juicePlan('star', { ...ON, theme: 'cuaderno' }).anim).toBe('stamp')
  })
  it('el combo suena más agudo cuanto más largo (con tope)', () => {
    const f = (n: number) => sfxNotes('combo', n)[0].f
    expect(f(3)).toBeGreaterThan(f(2))
    expect(f(6)).toBeGreaterThan(f(3))
    expect(f(50)).toBe(f(9))
  })
})

describe('contador animado', () => {
  it('va del valor inicial al final', () => {
    expect(tweenValue(100, 150, 0)).toBe(100)
    expect(tweenValue(100, 150, 1)).toBe(150)
    expect(tweenValue(100, 150, 2)).toBe(150)
    const mid = tweenValue(100, 150, 0.5)
    expect(mid).toBeGreaterThan(125) // sale rápido y frena al final
    expect(mid).toBeLessThan(150)
  })
})
