export default [
  {
    id: 'dh5-e5', title: ['La dama que ataca sola', 'The queen that attacks alone'],
    after: 'e4 d5 Nf3 dxe4 Ne5', bait: 'Qd5', best: 'Nd7', cost: 75, arrow: 'd1h5',
    text: ['Atacas al caballo y dejas que su dama sueñe con el mate en {f7}.', 'You hit the knight and let their queen dream of mate on {f7}.'],
    fall: 'Qh5 g6 Nxg6 Qxh5', win: ['Un peón frena todo el ataque, y el caballo de {e5} cae.', 'One pawn stops the whole attack, and the {e5} knight falls.'],
    dodge: 'd4 exd3 Nxd3 Nf6', safe: ['Sigues con un peón de más y todo por desarrollar.', 'You are still fine and ready to develop.'],
  },
  {
    id: 'dxb7-torre', title: ['Clavar… a la dama', 'Pinning… the queen'], theirs: true,
    after: 'e4 d5 exd5 Qxd5 Nc3 Qa5 Qf3 Nf6', bait: 'Bc4', arrow: 'f3b7',
    text: ['Atacar la dama con {Bg4} parece ganar tiempo. Ella mira a {b7}.', 'Hitting the queen with {Bg4} seems to win time. She is looking at {b7}.'],
    fall: 'Bg4 Qxb7', win: ['Al salir el alfil, {b7} se queda solo y tu torre también.', 'With the bishop gone, {b7} is alone and so is your rook.'],
    dodge: 'Nc6 Nge2 Bg4', safe: ['Primero el caballo. Después, el alfil sí ataca a la dama.', 'The knight first. Then the bishop really does hit the queen.'],
  },
  {
    id: 'f6-jaque', title: ['Echar al caballo con {f6}', 'Kicking the knight with {f6}'], theirs: true,
    after: 'e4 d5 Nf3 dxe4', bait: 'Ne5', arrow: 'd1h5',
    text: ['El caballo de {e5} molesta, y {f6} parece echarlo.', 'The {e5} knight is annoying, and {f6} seems to kick it out.'],
    fall: 'f6 Qh5+ g6 Nxg6', win: ['Abres la diagonal de tu rey y pierdes la torre.', 'You open the diagonal to your king and lose the rook.'],
    dodge: 'Nd7 Nxd7 Bxd7', safe: ['Le ofreces el cambio y sigues con tu peón de más.', 'You offer a trade and stay a pawn up.'],
  },
]
