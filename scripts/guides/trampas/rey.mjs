export default [
  {
    id: 'f6-dh5', title: ['El peón de {f6} no defiende', 'The {f6} pawn does not defend'],
    after: 'e4 e5 f4 f6', bait: 'fxe5', best: 'Nf3', cost: 45, arrow: 'd1h5',
    text: ['Cambias peones. Casi todos vuelven a comer sin mirar la diagonal de su rey.', 'You trade pawns. Almost everyone takes back without checking the diagonal to their king.'],
    fall: 'fxe5 Qh5+ g6 Qxe5+', win: ['Jaque, jaque… y la torre de {h8} es tuya.', 'Check, check… and the {h8} rook is yours.'],
    dodge: 'Nc6 Bc4 fxe5 Nf3', safe: ['Sigues con buen centro y su enroque es difícil.', 'You keep a good centre and they will struggle to castle.'],
  },
  {
    id: 'g5-caballo', title: ['Defender {f4} con {g5}', 'Holding {f4} with {g5}'],
    after: 'e4 e5 f4 exf4 Nf3 f6', bait: 'Bc4', best: 'd4', cost: 60, arrow: 'f3g5',
    text: ['Desarrollas. Ellos quieren guardar su peón con {g5}.', 'You develop. They want to hold their pawn with {g5}.'],
    fall: 'g5 Nxg5 fxg5 Qh5+', win: ['Entregas el caballo y el jaque lleva al mate.', 'You give up the knight and the check leads to mate.'],
    dodge: 'd5 Bxd5 Ne7 Bb3', safe: ['Recuperas espacio y mantienes el centro.', 'You gain space and keep the centre.'],
  },
  {
    id: 'dh4-jaque', title: ['El jaque de {h4}', 'The {h4} check'], theirs: true,
    after: 'e4 e5 f4 Nf6 fxe5', bait: 'Nxe4', arrow: 'd8h4',
    text: ['Echar al caballo con {d3} parece ganar tiempo. Tu rey no tiene peón en {f2}.', 'Kicking the knight with {d3} seems to gain time. Your king has no pawn on {f2}.'],
    fall: 'd3 Qh4+ g3 Nxg3', win: ['El jaque rompe tu flanco y te cuesta una torre.', 'The check tears your kingside open and costs you a rook.'],
    dodge: 'Nf3 Ng5 d4', safe: ['Con el caballo en {f3} se acabó el jaque.', 'With the knight on {f3} there is no more check.'],
  },
]
