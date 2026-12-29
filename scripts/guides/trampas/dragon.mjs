export default [
  {
    id: 'cg4-ab5', title: ['Atacar el alfil demasiado pronto', 'Hitting the bishop too soon'], theirs: true,
    after: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', bait: 'Be3', arrow: 'f6g4',
    text: ['Con {Ng4} parece que ganas el alfil. Tu rey sigue en el centro.', 'With {Ng4} you seem to win the bishop. Your king is still in the centre.'],
    fall: 'Ng4 Bb5+ Bd7 Qxg4', win: ['Al tapar el jaque dejas de defender {g4}: pierdes el caballo.', 'Blocking the check stops you defending {g4}: you lose the knight.'],
    dodge: 'Bg7 f3 O-O', safe: ['Primero el alfil y el enroque. Ya habrá tiempo de saltar.', 'Bishop and castling first. There will be time to jump later.'],
  },
]
