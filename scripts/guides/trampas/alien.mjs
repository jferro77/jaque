const B = 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7 Kxf7'
export default [
  {
    id: 'dama-d4', title: ['La dama que come gratis', 'The queen grabs a free pawn'],
    after: B, bait: 'Bd3', best: 'Nf3', cost: 100, arrow: 'd8d4',
    text: ['El peón de {d4} parece suelto. Pero el alfil tapa a tu dama, y se va a apartar con jaque.', 'The pawn on {d4} looks loose. But your bishop hides your queen, and it will move away with check.'],
    fall: 'Qxd4 Bg6+ Kxg6 Qxd4', win: ['Entregas el alfil y te llevas la dama.', 'You give up the bishop and win the queen.'],
    dodge: 'c5 dxc5 Nc6 Nf3', safe: ['Sigues con el caballo entregado, como siempre en el Alien: desarrolla deprisa.', 'You are still a knight down, as always in the Alien Gambit: develop fast.'],
  },
  {
    id: 'peon-d5', title: ['El peón que avanza', 'The pawn that marches on'],
    after: `${B} Nf3 Ng4 Bd3 c5`, bait: 'd5', best: 'd5', cost: 0, arrow: 'd8d5',
    text: ['Si el caballo se va de {f6}, avanza el peón. La dama puede comerlo… y ya no hay quien la vengue.', 'Once the knight leaves {f6}, push the pawn. The queen can take it… and nobody can avenge her.'],
    fall: 'Qxd5 Bg6+ Kxg6 Qxd5', win: ['Entregas el alfil con jaque y ganas la dama.', 'You give up the bishop with check and win the queen.'],
    dodge: 'Kg8 O-O Nf6 Ne5', safe: ['No pierdes nada: el peón de {d5} estorba y sigues atacando.', 'You lose nothing: the pawn on {d5} gets in their way and you keep attacking.'],
  },
  {
    id: 'dama-ne5', title: ['El caballo que destapa {d4}', 'The knight uncovers {d4}'],
    after: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 e6 Bd3 Be7 N1f3 O-O', bait: 'Ne5', best: 'O-O', cost: 35, arrow: 'd8d4',
    text: ['Al irse el caballo, nadie defiende {d4}. La dama lo ve gratis.', 'With the knight gone, nobody defends {d4}. The queen sees it for free.'],
    fall: 'Qxd4 Bxh7+ Nxh7 Qxd4', win: ['Jaque del alfil y tu dama se come la suya.', 'A bishop check, and your queen takes theirs.'],
    dodge: 'c5 dxc5', safe: ['No pasa nada: tu caballo de {e5} es fuerte y sigues atacando.', 'No harm done: your knight on {e5} is strong and you keep attacking.'],
  },
]
