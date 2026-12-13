import { describe, expect, it } from 'vitest'
import { readJson } from './storage'

const store = (data: Record<string, string>) => ({ getItem: (k: string) => data[k] ?? null })

describe('readJson', () => {
  it('lee el valor guardado', () => {
    expect(readJson(store({ a: '{"x":1}' }), 'a')).toEqual({ x: 1 })
  })
  it('null si no existe', () => {
    expect(readJson(store({}), 'a')).toBeNull()
  })
  it('null si el JSON está corrupto', () => {
    expect(readJson(store({ a: '{"x":' }), 'a')).toBeNull()
    expect(readJson(store({ a: 'undefined' }), 'a')).toBeNull()
  })
  it('null si el almacenamiento lanza', () => {
    const broken = { getItem: () => { throw new Error('SecurityError') } }
    expect(readJson(broken, 'a')).toBeNull()
  })
})
