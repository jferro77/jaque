const B = 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6'
export default [
  {
    id: 'cg4-e5', title: ['El caballo que se queda solo', 'The knight left on its own'],
    after: B, bait: 'e5', best: 'd3', cost: 110, arrow: 'd2d4',
    text: ['Echas al caballo. Su salto preferido es a {g4}, para comer {e5}.', 'You kick the knight. Its favourite jump is to {g4}, eyeing {e5}.'],
    fall: 'Ng4 d4', win: ['Todo queda defendido y {h3} viene después: el ataque se acabó.', 'Everything is covered and {h3} comes next: the attack is over.'],
    dodge: 'Nd5 d4', safe: ['Pagas parte de tu ventaja, pero sigues mejor y con un peón de más.', 'You give back part of your edge, but you are still better and a pawn up.'],
  },
  {
    id: 'ag5-dama', title: ['Clavar el caballo del Stafford', 'Pinning the Stafford knight'], theirs: true,
    after: `${B} d3`, bait: 'Bc5', arrow: 'c1g5',
    text: ['Clavar el caballo con {Bg5} parece normal. Es la trampa más famosa del Stafford.', 'Pinning the knight with {Bg5} looks normal. It is the most famous trap in the Stafford.'],
    fall: 'Bg5 Nxe4 Bxd8 Bxf2+ Ke2 Bg4#', win: ['Entregan la dama y te dan mate.', 'They give up the queen and checkmate you.'],
    dodge: 'Be2 Ng4 Bxg4', safe: ['Con {Be2} controlas {g4} y conservas el peón de más.', 'With {Be2} you cover {g4} and keep the extra pawn.'],
  },
]
