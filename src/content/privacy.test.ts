import html from '../../public/privacidad.html?raw'
import { describe, expect, it } from 'vitest'
import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from './privacy'
import { PRIVACY_EN_SECTIONS } from './privacy-en'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

describe('privacidad', () => {
  it('public/privacidad.html tiene el mismo texto que la pantalla', () => {
    expect(html).toContain(PRIVACY_UPDATED)
    for (const s of PRIVACY_SECTIONS) {
      for (const t of [s.title, ...s.paragraphs, ...(s.items ?? [])]) expect(html).toContain(esc(t))
    }
  })

  it('la versión en inglés tiene las mismas secciones, párrafos y puntos', () => {
    expect(PRIVACY_EN_SECTIONS.length).toBe(PRIVACY_SECTIONS.length)
    PRIVACY_SECTIONS.forEach((s, i) => {
      const en = PRIVACY_EN_SECTIONS[i]
      expect(en.paragraphs.length).toBe(s.paragraphs.length)
      expect(en.items?.length ?? 0).toBe(s.items?.length ?? 0)
      expect(en.title).not.toBe(s.title)
    })
  })
})
