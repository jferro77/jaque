const B = 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7 Kxf7'
export default [
  {
    id: 'clavar-caballo', title: ['¿Clavar el caballo?', 'Pin the knight?'], theirs: true,
    after: B, bait: 'Nf3', arrow: 'c8g4',
    text: ['Apetece clavar el caballo con {Bg4}. Es justo lo que esperan.', 'Pinning the knight with {Bg4} is tempting. It is exactly what they are waiting for.'],
    fall: 'Bg4 Ne5+ Ke8 Nxg4', win: ['El caballo salta con jaque y se come tu alfil.', 'The knight jumps with check and takes your bishop.'],
    dodge: 'c5 Bc4+ e6', safe: ['Rompes en el centro y sigues con una pieza de más.', 'You strike in the centre and stay a piece up.'],
  },
  {
    id: 'peon-d4', title: ['El peón de {d4} tiene truco', 'The {d4} pawn is poisoned'], theirs: true,
    after: B, bait: 'Bd3', arrow: 'd8d4',
    text: ['El peón de {d4} parece gratis. Mira qué hay detrás del alfil: su dama.', 'The {d4} pawn looks free. Look behind the bishop: their queen.'],
    fall: 'Qxd4 Bg6+ Kxg6 Qxd4', win: ['Jaque con el alfil y pierdes la dama.', 'A bishop check and you lose your queen.'],
    dodge: 'c5 dxc5 Nc6', safe: ['Atacas el centro en vez de comer: sigues con una pieza de más.', 'Hit the centre instead of grabbing: you stay a piece up.'],
  },
]
