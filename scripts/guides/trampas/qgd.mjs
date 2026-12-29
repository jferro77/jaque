export default [
  {
    id: 'elefante', title: ['La trampa del elefante', 'The Elephant Trap'],
    after: 'd4 d5 c4 e6 Nc3 Nf6 Bg5', bait: 'Nbd7', best: 'Be7', cost: 10, arrow: 'c3d5',
    text: ['Tu caballo de {f6} está clavado, así que {d5} parece un peón gratis.', 'Your {f6} knight is pinned, so {d5} looks like a free pawn.'],
    fall: 'cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Kxd8', miss: 2, win: ['Entregas la dama y el jaque de {b4} te la devuelve: ganas una pieza.', 'You give up the queen and the check on {b4} wins her back: you gain a piece.'],
    dodge: 'cxd5 exd5 e3 Be7', safe: ['Es una defensa normal y buena: tapas la clavada y enrocas.', 'It is a normal, good defence: break the pin and castle.'],
  },
]
