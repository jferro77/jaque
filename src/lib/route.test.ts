import { describe, expect, it } from 'vitest'
import { urlFor, viewFromSearch, viewToSearch, type View } from './route'

const roundTrip = (v: View) => viewFromSearch(viewToSearch(v))

describe('rutas', () => {
  it('Inicio no lleva query', () => {
    expect(viewToSearch({ name: 'home' })).toBe('')
    expect(viewFromSearch('')).toEqual({ name: 'home' })
  })

  it('ida y vuelta de las pantallas con datos', () => {
    expect(roundTrip({ name: 'lessons', lessonId: 'N1-TAC-03' })).toEqual({ name: 'lessons', lessonId: 'N1-TAC-03' })
    expect(roundTrip({ name: 'lessons', tab: 'practices', practice: 'N1-FIN-03#5' })).toEqual({ name: 'lessons', tab: 'practices', practice: 'N1-FIN-03#5' })
    expect(roundTrip({ name: 'lessons', tab: 'masters', master: 'morphy-opera-1858' })).toEqual({ name: 'lessons', tab: 'masters', master: 'morphy-opera-1858' })
    expect(roundTrip({ name: 'lessons', boss: '1-TAC-1' })).toEqual({ name: 'lessons', boss: '1-TAC-1' })
    expect(roundTrip({ name: 'lessons', list: true })).toEqual({ name: 'lessons', list: true })
    expect(roundTrip({ name: 'lessonReview', lessonId: 'N1-TAC-02' })).toEqual({ name: 'lessonReview', lessonId: 'N1-TAC-02' })
    expect(roundTrip({ name: 'lessonReview' })).toEqual({ name: 'lessonReview' })
    expect(roundTrip({ name: 'puzzles', theme: 'fork', review: true })).toEqual({ name: 'puzzles', theme: 'fork', review: true })
    expect(roundTrip({ name: 'review', gameId: 'lichess:abc', ply: 0 })).toEqual({ name: 'review', gameId: 'lichess:abc', ply: 0, tab: undefined })
    expect(roundTrip({ name: 'review', tab: 'tree' })).toEqual({ name: 'review', tab: 'tree', gameId: undefined, ply: undefined })
    expect(roundTrip({ name: 'run', mode: 'survival' })).toEqual({ name: 'run', mode: 'survival' })
    expect(roundTrip({ name: 'mistakes', mode: 'safe' })).toEqual({ name: 'mistakes', gameId: undefined, mode: 'safe' })
    expect(roundTrip({ name: 'openings' })).toEqual({ name: 'openings' })
    expect(roundTrip({ name: 'openings', line: 'w:e2e4 e7e5' })).toEqual({ name: 'openings', line: 'w:e2e4 e7e5' })
    expect(roundTrip({ name: 'openings', find: 'preguntas' })).toEqual({ name: 'openings', find: 'preguntas' })
    expect(roundTrip({ name: 'openings', find: 'trampas' })).toEqual({ name: 'openings', find: 'trampas' })
    expect(roundTrip({ name: 'openings', find: 'nada' as never })).toEqual({ name: 'openings' })
    expect(roundTrip({ name: 'openings', guide: 'danes' })).toEqual({ name: 'openings', guide: 'danes' })
    expect(roundTrip({ name: 'openings', guide: 'danes', part: 'l:bb4-toma' })).toEqual({ name: 'openings', guide: 'danes', part: 'l:bb4-toma' })
    expect(roundTrip({ name: 'openings', rep: 'n1-w-italiana' })).toEqual({ name: 'openings', rep: 'n1-w-italiana' })
    expect(roundTrip({ name: 'openings', rep: 'n1-w-italiana', part: 'm:0@6' })).toEqual({ name: 'openings', rep: 'n1-w-italiana', part: 'm:0@6' })
    expect(roundTrip({ name: 'progress' })).toEqual({ name: 'progress' })
    expect(roundTrip({ name: 'achievements' })).toEqual({ name: 'achievements' })
    expect(viewToSearch({ name: 'privacy' })).toBe('v=privacy')
    expect(roundTrip({ name: 'privacy' })).toEqual({ name: 'privacy' })
  })

  it('una FEN con espacios y barras sobrevive a la URL', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'
    const v = roundTrip({ name: 'play', fen, color: 'black', back: { name: 'home' } })
    expect(v).toEqual({ name: 'play', fen, color: 'black', back: { name: 'review' } })
  })

  it('una FEN mal escrita llega a la vista (que avisa)', () => {
    expect(viewFromSearch('v=play&fen=garbage&color=white')).toEqual({ name: 'play', fen: 'garbage', color: 'white', back: { name: 'review' } })
  })

  it('lo desconocido o incompleto lleva a Inicio', () => {
    expect(viewFromSearch('v=inventada')).toEqual({ name: 'home' })
    expect(viewFromSearch('v=play&fen=x')).toEqual({ name: 'home' })
    expect(viewFromSearch('v=run&modo=otro')).toEqual({ name: 'run', mode: undefined })
    expect(viewFromSearch('lichess=callback&code=1')).toEqual({ name: 'home' })
  })

  it('urlFor conserva la ruta y el hash', () => {
    expect(urlFor({ name: 'lessons' }, { pathname: '/', hash: '#x' })).toBe('/?v=lessons#x')
    expect(urlFor({ name: 'home' }, { pathname: '/', hash: '' })).toBe('/')
  })
})

describe('rutas del rival', () => {
  it('rival y sitio en la pestaña de estudio', () => {
    const v: View = { name: 'review', tab: 'scout', rival: 'Magnus', site: 'lichess' }
    expect(viewFromSearch(viewToSearch(v))).toEqual({ ...v, gameId: undefined, ply: undefined })
  })
})
