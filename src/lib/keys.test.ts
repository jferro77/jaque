import { describe, expect, it } from 'vitest'
import { isEditableTarget, navArrow, type KeyLike } from './keys'

const ev = (key: string, target: unknown = { tagName: 'BODY' }, mods: Partial<KeyLike> = {}): KeyLike => ({
  key,
  ctrlKey: false,
  altKey: false,
  metaKey: false,
  target: target as EventTarget,
  ...mods,
})

describe('navArrow', () => {
  it('flechas sin modificadores fuera de un campo', () => {
    expect(navArrow(ev('ArrowLeft'))).toBe(-1)
    expect(navArrow(ev('ArrowRight', { tagName: 'BUTTON' }))).toBe(1)
    expect(navArrow(ev('ArrowUp'))).toBeNull()
    expect(navArrow(ev('a'))).toBeNull()
  })

  it('ignora input, textarea, select y contenteditable', () => {
    for (const tagName of ['INPUT', 'TEXTAREA', 'SELECT', 'input']) expect(navArrow(ev('ArrowLeft', { tagName }))).toBeNull()
    expect(navArrow(ev('ArrowRight', { tagName: 'DIV', isContentEditable: true }))).toBeNull()
  })

  it('ignora Ctrl, Alt y Meta', () => {
    expect(navArrow(ev('ArrowLeft', undefined, { ctrlKey: true }))).toBeNull()
    expect(navArrow(ev('ArrowLeft', undefined, { altKey: true }))).toBeNull()
    expect(navArrow(ev('ArrowRight', undefined, { metaKey: true }))).toBeNull()
  })

  it('sin destino no es un campo', () => {
    expect(isEditableTarget(null)).toBe(false)
    expect(navArrow(ev('ArrowLeft', null))).toBe(-1)
  })
})
