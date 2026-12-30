export default [
  {
    id: 'halosar', title: ['La dama en {b4}', 'The queen on {b4}'], theirs: true,
    after: 'd4 d5 Nc3 Nf6 e4 dxe4 f3 exf3 Qxf3 Qxd4', bait: 'Be3', arrow: 'e3d4',
    text: ['Echa a tu dama, y {Qb4} parece activa: ataca {b2}. Pero su rey se enroca y su dama mira a {b7}.', 'It kicks your queen, and {Qb4} looks active: it hits {b2}. But their king castles and their queen eyes {b7}.'],
    fall: 'Qb4 O-O-O Bg4 Nb5', miss: 2, win: ['Ataca {c7} y a tu dama no le vale comerse el caballo: hay jaque de alfil y la pierdes.', 'It hits {c7}, and your queen cannot take the knight: a bishop check wins her.'],
    dodge: 'Qg4 Qf2 Qf5', safe: ['Tu dama se aleja del lío y sigues con dos peones de más.', 'Your queen steps away from trouble and you stay two pawns up.'],
  },
]
