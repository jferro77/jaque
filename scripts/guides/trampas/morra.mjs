export default [
  {
    id: 'siberiana', title: ['La trampa siberiana', 'The Siberian Trap'], theirs: true,
    after: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2', bait: 'Ng4', arrow: 'c7h2',
    text: ['El caballo de {g4} parece pedir {h3}. Su dama mira a {h2}.', 'The {g4} knight seems to beg for {h3}. Their queen is eyeing {h2}.'],
    fall: 'h3 Nd4', win: ['Atacan tu dama y amenazan mate en {h2}: la pierdes.', 'They hit your queen and threaten mate on {h2}: you lose her.'],
    dodge: 'Rd1 Bc5 Nb5', safe: ['La torre controla {d4} y el caballo ataca su dama.', 'The rook covers {d4} and the knight hits their queen.'],
  },
]
