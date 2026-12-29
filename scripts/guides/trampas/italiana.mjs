export default [
  {
    id: 'nxe5-dh5', title: ['Cambios que cuestan un peón', 'Trades that cost a pawn'],
    after: 'e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6', bait: 'dxe5', best: 'Nc3', cost: 30, arrow: 'c6e5',
    text: ['Invitas a cambiar caballos en {e5}. Parece que todo se simplifica.', 'You invite them to trade knights on {e5}. It looks like everything simplifies.'],
    fall: 'Nxe5 Nxe5 dxe5 Qh5', win: ['Tu dama ataca {f7} y {e5} a la vez: te llevas un peón y su rey queda flojo.', 'Your queen hits {f7} and {e5} at once: you win a pawn and their king is weak.'],
    dodge: 'dxe5 Qxd8+ Bxd8 Be3', safe: ['Sin damas y con tus piezas mejor puestas.', 'Queens are off and your pieces are better placed.'],
  },
  {
    id: 'ac5-f7', title: ['Otra vez {f7}', '{f7} again'],
    after: 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxd4 exd4', bait: 'd3', best: 'O-O', cost: 0, arrow: 'c4f7',
    text: ['Juegas tranquilo y esperas a que saquen el alfil a {c5}.', 'You play quietly and wait for their bishop to come to {c5}.'],
    fall: 'Bc5 Bxf7+ Kxf7 Qh5+ g6 Qxc5', win: ['Jaque, jaque y recuperas el alfil: un peón más y su rey en medio.', 'Check, check and you win the bishop back: a pawn up, with their king in the middle.'],
    dodge: 'Nf6 O-O', safe: ['No has perdido nada: enrocas y sigues mejor.', 'You have lost nothing: castle and stay better.'],
  },
  {
    id: 'cd4-dg5', title: ['El peón de {e5} sin defensa', 'The undefended {e5} pawn'], theirs: true,
    after: 'e4 e5 Nf3 Nc6 Bc4', bait: 'Nd4', arrow: 'd8g5',
    text: ['Dejan {e5} suelto. Esta trampa caza a miles de personas cada día.', 'They leave {e5} hanging. This trap catches people every single day.'],
    fall: 'Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#', win: ['La dama entra por {g2} y te dan mate con el caballo.', 'The queen breaks in on {g2} and the knight gives mate.'],
    dodge: 'Nxd4 exd4 O-O', safe: ['Cambias el caballo, enrocas y tienes ventaja.', 'Trade the knight, castle and you are better.'],
  },
]
