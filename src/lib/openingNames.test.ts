import { describe, expect, it } from 'vitest'
import { openingNameEs } from './openingNames'

describe('openingNameEs', () => {
  it.each([
    ['Sicilian Defense', 'Defensa Siciliana'],
    ['Sicilian Defense: Najdorf Variation', 'Defensa Siciliana: Variante Najdorf'],
    ['Sicilian Defense: Najdorf Variation, English Attack', 'Defensa Siciliana: Variante Najdorf, Ataque Inglés'],
    ["Queen's Gambit Declined: Exchange Variation", 'Gambito de Dama Rehusado: Variante del Cambio'],
    ['French Defense: Classical Variation', 'Defensa Francesa: Variante Clásica'],
    ['Caro-Kann Defense: Advance Variation', 'Defensa Caro-Kann: Variante del Avance'],
    ['Ruy Lopez: Berlin Defense', 'Apertura Española: Defensa Berlin'],
    ['Italian Game: Two Knights Defense', 'Apertura Italiana: Defensa de los Dos Caballos'],
    ['Four Knights Game: Glek Variation', 'Apertura de los Cuatro Caballos: Variante Glek'],
    ["Queen's Indian Defense, with e3, Bb4+ Line", 'Defensa India de Dama: con e3, Línea Ab4+'],
    ['Hungarian Opening: Sicilian Invitation', 'Apertura Húngara: Invitación Siciliana'],
    // Chess.com: sin dos puntos y a veces sin apóstrofos
    ['Pirc Defense Modern Defense Geller System', 'Defensa Pirc: Defensa Moderna, Sistema Geller'],
    ['Kings Indian Defense Samisch Normal Defense', 'Defensa India de Rey: Defensa Samisch Normal'],
    ['Indian Game East Indian Colle System', 'Defensa India: Sistema Colle Indio del Este'],
    ['Pirc Defense Main Line', 'Defensa Pirc: Línea principal'],
  ])('%s → %s', (en, es) => {
    expect(openingNameEs(en)).toBe(es)
  })

  it('deja igual lo que no reconoce', () => {
    expect(openingNameEs('Lasker Simul Special')).toBe('Lasker Simul Special')
    expect(openingNameEs(undefined)).toBe('')
  })
})
