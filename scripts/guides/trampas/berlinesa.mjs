const B = 'e4 e5 Nf3 Nc6 Bb5 Nf6'
export default [
  {
    id: 'peon-e5', title: ['El peón de {e5} suelto', 'The loose {e5} pawn'],
    after: `${B} Bxc6 dxc6 d3`, bait: 'Bc5', best: 'Bd6', cost: 25, arrow: 'd8d4',
    text: ['Dejas {e5} sin defensa. Al comerlo olvidan que tu dama tiene {d4}.', 'You leave {e5} undefended. When they take it they forget your queen has {d4}.'],
    fall: 'Nxe5 Qd4 Be3 Qxe5', win: ['Amenazas mate en {f2} y el caballo a la vez: ganas pieza.', 'You threaten mate on {f2} and the knight at once: you win a piece.'],
    dodge: 'O-O Qe7', safe: ['No has perdido nada: defiendes {e5} y sigues desarrollando.', 'Nothing lost: you defend {e5} and keep developing.'],
  },
  {
    id: 'd5-clavado', title: ['Defender con {d5}', 'Backing it up with {d5}'], theirs: true,
    after: `${B} O-O Nxe4`, bait: 'Re1', arrow: 'd7d5',
    text: ['Apetece sostener el caballo con {d5}. Tu rey sigue en la columna abierta.', 'Propping the knight up with {d5} is tempting. Your king is still on the open file.'],
    fall: 'd5 d3', win: ['El caballo está clavado delante de tu rey: lo ataca un peón y lo pierdes.', 'The knight is stuck in front of your king: a pawn hits it and you lose it.'],
    dodge: 'Nd6 Nxe5 Be7', safe: ['El caballo se retira atacando y tapas la columna.', 'The knight drops back with a threat and you block the file.'],
  },
]
