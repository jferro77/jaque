export default [
  {
    id: 'cb5-c7', title: ['El peón de {b2} envenenado', 'The poisoned {b2} pawn'],
    after: 'd4 d5 Nf3 Nf6 Bf4 c5 e3 Qb6', bait: 'Nc3', best: 'Qc1', cost: 0, arrow: 'b6b2',
    text: ['Dejas {b2} sin defender. Tu caballo ya piensa en {b5} y {c7}.', 'You leave {b2} undefended. Your knight is already thinking of {b5} and {c7}.'],
    fall: 'Qxb2 Nb5', win: ['Amenazas {Nc7+} con tenedor, y su dama está lejos y en peligro.', 'You threaten the {Nc7+} fork, and their queen is far away and in danger.'],
    dodge: 'a6 dxc5 Qxc5 a3', safe: ['Tienes las piezas fuera y ninguna debilidad.', 'Your pieces are out and you have no weaknesses.'],
  },
  {
    id: 'f6-dh5', title: ['El alfil que parece perdido', 'The bishop that looks lost'],
    after: 'd4 d5 Nf3 e6 Bf4 f6', bait: 'e3', best: 'c4', cost: 30, arrow: 'g7g5',
    text: ['Con {g5} creen que cazan tu alfil. Tu dama tiene la diagonal abierta.', 'With {g5} they think they trap your bishop. Your queen has an open diagonal.'],
    fall: 'g5 Nxg5 fxg5 Qh5+', win: ['Jaque: su rey sale de casa y tu alfil salta a {e5}.', 'Check: their king is dragged out and your bishop jumps to {e5}.'],
    dodge: 'c5 c4', safe: ['Nada ha cambiado: desarrollas y él ha debilitado su rey.', 'Nothing has changed: you develop and they have weakened their king.'],
  },
]
