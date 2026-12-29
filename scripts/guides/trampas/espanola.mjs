export default [
  {
    id: 'ac5-f7', title: ['El alfil a {c5} sin mirar', 'Bishop to {c5} without looking'],
    after: 'e4 e5 Nf3 Nc6 Bb5 Nd4 Nxd4 exd4', bait: 'Bc4', best: 'O-O', cost: 20, arrow: 'c4f7',
    text: ['Retiras el alfil como si nada. Mira a {f7}, y ellos quieren sacar el suyo.', 'You drop the bishop back quietly. It eyes {f7}, and they want to bring theirs out.'],
    fall: 'Bc5 Bxf7+ Kxf7 Qh5+ g6 Qxc5', win: ['Jaque, jaque y te llevas el alfil de {c5}: un peón limpio y su rey sin enroque.', 'Check, check and the {c5} bishop is yours: a clean pawn, and their king cannot castle.'],
    dodge: 'Nf6 O-O', safe: ['Enrocas y juegas con normalidad.', 'Castle and play normally.'],
  },
  {
    id: 'd5-ce5', title: ['El contragolpe en {d5}', 'The {d5} counterpunch'],
    after: 'e4 e5 Nf3 Nc6 Bb5 d5', bait: 'Nxe5', best: 'exd5', cost: 0, arrow: 'd5e4',
    text: ['Comes en {e5} y les dejas {e4}. El caballo de {c6} está clavado.', 'You take on {e5} and leave them {e4}. The {c6} knight is pinned.'],
    fall: 'dxe4 Nxc6 bxc6 Bxc6+ Bd7 Bxa8', win: ['Uno tras otro: caballo, peón con jaque y torre.', 'One after another: knight, pawn with check and rook.'],
    dodge: 'Bd7 Bxc6', safe: ['Sigues con un peón de más.', 'You stay a pawn up.'],
  },
  {
    id: 'dg5-d3', title: ['La dama en {g5}', 'The queen on {g5}'], theirs: true,
    after: 'e4 e5 Nf3 Nc6 Bb5 Nd4 Nxd4 exd4 O-O', bait: 'Qg5', arrow: 'g5b5',
    text: ['Atacas a su dama con {d3}… pero ella también mira tu alfil.', 'You hit their queen with {d3}… but she is also eyeing your bishop.'],
    fall: 'd3 Qxb5', win: ['Pierdes el alfil de {b5} sin nada a cambio.', 'You lose the {b5} bishop for nothing.'],
    dodge: 'Bc4 Qh4 d3', safe: ['Primero salvas el alfil, y además apuntas a {f7}.', 'Save the bishop first, and aim at {f7} too.'],
  },
]
