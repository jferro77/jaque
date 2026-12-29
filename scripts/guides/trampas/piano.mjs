export default [
  {
    id: 'cg5-f7', title: ['Dejar que coman en {f7}', 'Let them take on {f7}'],
    after: 'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Ng5 O-O O-O', bait: 'h6', best: 'd5', cost: 35, arrow: 'g5f7',
    text: ['Echas al caballo. Llevárselo todo en {f7} tienta mucho.', 'You kick the knight. Taking everything on {f7} is very tempting.'],
    fall: 'Nxf7 Rxf7 Bxf7+ Kxf7', win: ['Tus dos piezas valen más que su torre: ellos se quedan sin nada desarrollado.', 'Your two pieces are worth more than the rook: they have nothing developed.'],
    dodge: 'Nf3 d6', safe: ['Su caballo ha perdido tiempo y todo está igual.', 'Their knight has lost time and all is level.'],
  },
  {
    id: 'cxe4-b4', title: ['El peón de {e4} envenenado', 'The poisoned {e4} pawn'], theirs: true,
    after: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4', bait: 'e5', arrow: 'e5f6',
    text: ['Te atacan el caballo. Clavar el peón con {Qe7} parece ingenioso.', 'They hit your knight. Pinning the pawn with {Qe7} seems clever.'],
    fall: 'Qe7 O-O', win: ['Tu caballo sigue atacado y su torre llega a {e1}, justo enfrente de tu dama y tu rey.', 'Your knight is still hit and their rook is coming to {e1}, facing your queen and king.'],
    dodge: 'd5 Bb5 Ne4', safe: ['Contraatacas en el centro: la mejor respuesta casi siempre.', 'You strike back in the centre: almost always the best answer.'],
  },
]
