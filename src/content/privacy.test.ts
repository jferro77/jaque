import html from '../../public/privacidad.html?raw'
import { describe, expect, it } from 'vitest'
import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from './privacy'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

describe('privacidad', () => {
  it('public/privacidad.html tiene el mismo texto que la pantalla', () => {
    expect(html).toContain(PRIVACY_UPDATED)
    for (const s of PRIVACY_SECTIONS) {
      for (const t of [s.title, ...s.paragraphs, ...(s.items ?? [])]) expect(html).toContain(esc(t))
    }
  })
})
