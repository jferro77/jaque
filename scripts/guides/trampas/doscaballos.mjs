export default [
  {
    id: 'cxg5-clavada', title: ['El sacrificio en {g5}', 'The {g5} sacrifice'],
    after: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 Bg5 h6 Bh4', bait: 'g5', best: 'd6', cost: 5, arrow: 'f3g5',
    text: ['Avanzas un peón delante de tu rey. Parece una invitación a sacrificar.', 'You push a pawn in front of your king. It looks like an invitation to sacrifice.'],
    fall: 'Nxg5 hxg5 Bxg5 Be7', win: ['Aún no has enrocado: deshaces la clavada y te quedas la pieza.', 'You have not castled yet: you break the pin and keep the piece.'],
    dodge: 'Bg3 d6', safe: ['Has echado al alfil. Tu rey puede quedarse en el centro o ir al otro lado.', 'You have kicked the bishop. Your king can stay in the centre or go the other way.'],
  },
  {
    id: 'cd5-dama', title: ['Recuperar el peón de {d5}', 'Winning back the {d5} pawn'], theirs: true,
    after: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5', bait: 'd3', arrow: 'd1f3',
    text: ['Defienden el alfil y te dejan {d5} a tiro. Ojo a {f7}.', 'They defend the bishop and leave {d5} for you. Watch {f7}.'],
    fall: 'Nxd5 Qf3', win: ['La dama ataca {f7} y el caballo de {d5} a la vez.', 'The queen hits {f7} and the {d5} knight at once.'],
    dodge: 'h6 Nf3 e4', safe: ['Echas al caballo y ganas tiempo: el peón ya caerá.', 'You kick the knight and gain time: the pawn can wait.'],
  },
]
