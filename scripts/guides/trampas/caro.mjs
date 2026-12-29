export default [
  {
    id: 'cg5-f7', title: ['El sacrificio que no funciona', 'The sacrifice that does not work'],
    after: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng5', bait: 'Nf6', best: 'e6', cost: 15, arrow: 'g5f7',
    text: ['Desarrollas y dejas {f7} «libre». Quien conoce el Gambito Alien pica solo.', 'You develop and leave {f7} “free”. Anyone who knows the Alien Gambit walks right in.'],
    fall: 'Nxf7 Kxf7', win: ['Con tu alfil ya fuera, su ataque no llega: tienes una pieza de más.', 'With your bishop already out, the attack never arrives: you are a piece up.'],
    dodge: 'Bd3 Bxd3 Qxd3 h6', safe: ['Cambias alfiles y echas al caballo, sin problemas.', 'You trade bishops and kick the knight, no problems.'],
  },
  {
    id: 'regalo-d3', title: ['El regalo de {d3}', 'The {d3} gift'], theirs: true,
    after: 'e4 c6 Nf3 d5 d3 dxe4 Ng5 exd3', bait: 'Bxd3', arrow: 'g5f7',
    text: ['Te regalan un peón y su caballo se queda en {g5}. ¿Lo echas con {h6}?', 'They give you a pawn and leave a knight on {g5}. Kick it with {h6}?'],
    fall: 'h6 Nxf7 Kxf7 Bg6+ Kxg6 Qxd8', win: ['El rey come, el alfil da jaque y pierdes la dama.', 'The king takes, the bishop checks and you lose your queen.'],
    dodge: 'Nd7 Qe2 Nc5', safe: ['Tapas la columna de la dama y te quedas el peón.', 'You block the queen’s file and keep the pawn.'],
  },
  {
    id: 'alfil-encerrado', title: ['El alfil encerrado', 'The bishop with no way out'], theirs: true,
    after: 'e4 c6 d4 d5 e5 Bf5', bait: 'h4', arrow: 'g2g4',
    text: ['Parece una jugada rara. Prepara {g4} y {h5} para cazar tu alfil.', 'It looks like an odd move. It prepares {g4} and {h5} to hunt your bishop.'],
    fall: 'e6 g4 Bg6 h5', win: ['Entre los peones, tu alfil no tiene casillas.', 'Between the pawns, your bishop has no squares.'],
    dodge: 'h5 c4 e6', safe: ['Con {h5} frenas los peones y el alfil respira.', 'With {h5} you stop the pawns and the bishop can breathe.'],
  },
]
