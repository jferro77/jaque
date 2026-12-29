export default [
  {
    id: 'ab4-be7', title: ['El alfil que vuelve a casa', 'The bishop that goes home'],
    after: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bb4+ c3 dxc3', bait: 'bxc3', best: 'O-O', cost: 10, arrow: 'd1d5',
    text: ['Atacas al alfil. Lo prudente parece llevarlo a {e7}.', 'You hit the bishop. Dropping it back to {e7} looks prudent.'],
    fall: 'Be7 Qd5', win: ['Mate en {f7} a la vista: para evitarlo tienen que perder una pieza.', 'Mate on {f7} is coming: to stop it they must lose a piece.'],
    dodge: 'Ba5 O-O', safe: ['Tienes un peón menos y mucho desarrollo a cambio.', 'You are a pawn down with lots of development in return.'],
  },
  {
    id: 'cg5-ce5', title: ['Defender {f7} a la ligera', 'A careless defence of {f7}'],
    after: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5', bait: 'Ng5', best: 'c3', cost: 25, arrow: 'g5f7',
    text: ['Dos piezas contra {f7}. Atacar tu alfil con {Ne5} parece resolverlo.', 'Two pieces against {f7}. Hitting your bishop with {Ne5} seems to solve it.'],
    fall: 'Ne5 Nxf7 Nxf7 Bxf7+ Kxf7 Qh5+', win: ['Recuperas la pieza con jaque doble… y ganas el alfil de {c5}.', 'You win the piece back with a check that also hits the {c5} bishop.'],
    dodge: 'Nh6 O-O', safe: ['Defendido {f7}, enrocas y buscas el centro.', 'With {f7} covered, castle and go for the centre.'],
  },
]
